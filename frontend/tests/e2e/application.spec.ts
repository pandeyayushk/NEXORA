import { expect, test, type Page, type TestInfo } from '@playwright/test'

async function register(page: Page, label = 'Owner') {
  const email = `e2e-${label.toLowerCase().replace(/\s+/g, '-')}-${crypto.randomUUID()}@example.test`
  await page.goto('/register')
  await page.getByLabel('Name').fill(`${label} User`)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password', { exact: true }).fill('nexora-test-pass-123')
  await page.getByLabel('Confirm password').fill('nexora-test-pass-123')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible()
  return email
}

async function createWorkspace(page: Page, name: string) {
  await page.getByRole('button', { name: 'Create workspace' }).first().click()
  const dialog = page.locator('dialog[open]')
  await dialog.getByLabel('Workspace name').fill(name)
  await dialog.getByRole('button', { name: 'Create workspace', exact: true }).click()
  await expect(page.getByRole('heading', { name })).toBeVisible()
}

async function createWorkspaceFromSwitcher(page: Page, name: string) {
  await page.getByRole('button', { name: /Current workspace/ }).first().click()
  await page.getByRole('dialog', { name: 'Choose a workspace' }).getByRole('button', { name: 'Create workspace' }).click()
  const dialog = page.locator('dialog[open]')
  await dialog.getByLabel('Workspace name').fill(name)
  await dialog.getByRole('button', { name: 'Create workspace', exact: true }).click()
  await expect(page.getByRole('heading', { name })).toBeVisible()
}

async function screenshot(page: Page, testInfo: TestInfo, name: string) {
  await page.screenshot({ path: testInfo.outputPath(`${name}.png`), fullPage: true })
}

test('registration, restored cookie session, logout, and protected-route redirect', async ({ page }) => {
  await page.goto('/settings')
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()

  const email = await register(page)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page).toHaveURL(/\/login$/)

  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password', { exact: true }).fill('wrong-password')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('alert')).toContainText(/invalid|credentials/i)
  await page.getByLabel('Password', { exact: true }).fill('nexora-test-pass-123')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible()
})

test('owner creates workspace and task, then follows the allowed status transition', async ({ page }) => {
  await register(page)
  let workspaceName = `E2E Workspace ${Date.now()}`
  await createWorkspace(page, workspaceName)

  await page.goto('/settings')
  const updatedWorkspaceName = `${workspaceName} Updated`
  await page.locator('main').getByLabel('Workspace name').fill(updatedWorkspaceName)
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByRole('status')).toContainText('Workspace information saved')
  workspaceName = updatedWorkspaceName

  await page.getByRole('link', { name: 'Workspace tasks' }).click()
  await page.getByRole('button', { name: 'New task' }).click()
  await page.getByLabel('Title').fill('E2E task transition')
  await page.getByLabel('Priority').selectOption('HIGH')
  await expect(page.getByLabel('Assignee')).toContainText('Owner User')
  await page.getByLabel('Assignee').selectOption({ label: 'Owner User' })
  await page.getByRole('button', { name: 'Create task' }).click()
  await expect(page.getByRole('heading', { name: 'To Do' })).toBeVisible()
  await expect(page.getByText('E2E task transition')).toBeVisible()

  const workspacesResponse = await page.request.get('http://127.0.0.1:5101/api/workspaces')
  const workspacesPayload = await workspacesResponse.json() as { workspaces: Array<{ _id: string; name: string }> }
  const workspaceId = workspacesPayload.workspaces.find((workspace) => workspace.name === workspaceName)?._id
  expect(workspaceId).toBeTruthy()
  const tasksResponse = await page.request.get(`http://127.0.0.1:5101/api/workspaces/${workspaceId}/tasks`)
  const tasksPayload = await tasksResponse.json() as { tasks: Array<{ _id: string; title: string }> }
  const taskId = tasksPayload.tasks.find((task) => task.title === 'E2E task transition')?._id
  expect(taskId).toBeTruthy()
  const invalidTransition = await page.request.patch(
    `http://127.0.0.1:5101/api/workspaces/${workspaceId}/tasks/${taskId}`,
    { data: { status: 'COMPLETED' } },
  )
  expect(invalidTransition.status()).toBe(400)

  await page.getByRole('button', { name: 'Edit E2E task transition' }).click()
  const statusSelect = page.getByLabel('Status', { exact: true })
  await expect(statusSelect.locator('option[value="COMPLETED"]')).toHaveCount(0)
  await statusSelect.selectOption('IN_PROGRESS')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByRole('heading', { name: 'In Progress' })).toBeVisible()

  await page.getByRole('link', { name: 'My Tasks' }).click()
  await expect(page.getByText('E2E task transition')).toBeVisible()
  await expect(page.getByText(workspaceName).first()).toBeVisible()
  await page.getByLabel('Status', { exact: true }).selectOption('TODO')
  await expect(page.getByText('No tasks match these filters')).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.getByText('E2E task transition')).toBeVisible()
})

test('owner adds, promotes, demotes, and removes a member; member controls stay restricted', async ({ page, browser }) => {
  await register(page, 'Collaboration Owner')
  const workspaceName = `Collaboration ${Date.now()}`
  await createWorkspace(page, workspaceName)

  const memberPage = await browser.newPage()
  const memberEmail = await register(memberPage, 'Collaboration Member')
  await page.getByRole('link', { name: 'Members' }).click()
  await page.getByRole('button', { name: 'Add member' }).click()
  const addDialog = page.locator('dialog[open]')
  await addDialog.getByLabel('Account email').fill(memberEmail)
  await addDialog.getByRole('button', { name: 'Add member' }).click()
  const memberRow = page.getByRole('listitem').filter({ hasText: memberEmail })
  await expect(memberRow.locator('p.member-name')).toContainText('Collaboration Member User')
  await expect(page.getByLabel('Role for Collaboration Owner User').locator('option[value="MEMBER"]')).toBeDisabled()

  await memberPage.reload()
  await memberPage.getByRole('link', { name: 'Members' }).click()
  await expect(memberPage.getByRole('heading', { name: workspaceName })).toBeVisible()
  await expect(memberPage.getByRole('button', { name: 'Add member' })).toHaveCount(0)
  await expect(memberPage.getByRole('button', { name: 'Remove' })).toHaveCount(0)
  await expect(memberPage.getByLabel(/^Role for/)).toHaveCount(0)

  const memberRole = page.getByLabel('Role for Collaboration Member User')
  await memberRole.selectOption('OWNER')
  await expect(memberRole).toHaveValue('OWNER')
  await memberRole.selectOption('MEMBER')
  await expect(memberRole).toHaveValue('MEMBER')
  await memberRow.getByRole('button', { name: 'Remove' }).click()
  await page.getByRole('dialog', { name: 'Remove this member?' }).getByRole('button', { name: 'Remove member' }).click()
  await expect(page.getByText(memberEmail)).toHaveCount(0)

  await memberPage.reload()
  await memberPage.goto('/workspace-tasks')
  await expect(memberPage.getByRole('heading', { name: 'Choose a workspace to view tasks' })).toBeVisible()
  await memberPage.close()
})

test('owner switches workspaces, deletes one, and preserves a valid selection', async ({ page }) => {
  await register(page, 'Workspace Switch')
  const firstWorkspace = `Switch Alpha ${Date.now()}`
  const secondWorkspace = `Switch Beta ${Date.now()}`
  await createWorkspace(page, firstWorkspace)
  await createWorkspaceFromSwitcher(page, secondWorkspace)

  const switcher = page.getByRole('button', { name: /Current workspace/ }).first()
  await switcher.click()
  await page.getByRole('dialog', { name: 'Choose a workspace' }).getByRole('button', { name: `${firstWorkspace}, owner` }).click()
  await expect(page.getByRole('heading', { name: firstWorkspace })).toBeVisible()
  await switcher.click()
  await page.getByRole('dialog', { name: 'Choose a workspace' }).getByRole('button', { name: `${secondWorkspace}, owner` }).click()
  await expect(page.getByRole('heading', { name: secondWorkspace })).toBeVisible()

  await page.goto('/settings')
  await page.getByRole('button', { name: 'Delete workspace' }).click()
  await page.getByRole('dialog', { name: 'Delete workspace?' }).getByRole('button', { name: 'Delete workspace' }).click()
  await expect(page.locator('main').getByLabel('Workspace name')).toHaveValue(firstWorkspace)

  await page.getByRole('button', { name: /Current workspace/ }).first().click()
  const workspaceOptions = page.getByRole('dialog', { name: 'Choose a workspace' })
  await expect(workspaceOptions.getByRole('button', { name: `${secondWorkspace}, owner` })).toHaveCount(0)
  await expect(workspaceOptions.getByRole('button', { name: `${firstWorkspace}, owner` })).toBeVisible()
})

test('task reassignment updates My Tasks and task deletion follows creator/owner authorization', async ({ page, browser }) => {
  await register(page, 'Task Owner')
  const workspaceName = `Task Access ${Date.now()}`
  await createWorkspace(page, workspaceName)
  const memberPage = await browser.newPage()
  const memberEmail = await register(memberPage, 'Task Member')

  await page.goto('/members')
  await page.getByRole('button', { name: 'Add member' }).click()
  const addDialog = page.locator('dialog[open]')
  await addDialog.getByLabel('Account email').fill(memberEmail)
  await addDialog.getByRole('button', { name: 'Add member' }).click()
  await expect(page.getByText(memberEmail)).toBeVisible()

  await page.goto('/workspace-tasks')
  await page.getByRole('button', { name: 'New task' }).click()
  await page.getByLabel('Title').fill('Owner task to reassign')
  await page.getByLabel('Assignee').selectOption({ label: 'Task Owner User' })
  await page.getByRole('button', { name: 'Create task' }).click()
  await expect(page.getByText('Owner task to reassign')).toBeVisible()

  await memberPage.reload()
  await memberPage.goto('/workspace-tasks')
  await expect(memberPage.getByText('Owner task to reassign')).toBeVisible()
  await expect(memberPage.getByRole('button', { name: 'Delete Owner task to reassign' })).toHaveCount(0)
  const memberWorkspacesResponse = await memberPage.request.get('http://127.0.0.1:5101/api/workspaces')
  const memberWorkspaces = await memberWorkspacesResponse.json() as { workspaces: Array<{ _id: string; name: string }> }
  const workspaceId = memberWorkspaces.workspaces.find((workspace) => workspace.name === workspaceName)?._id
  expect(workspaceId).toBeTruthy()
  const memberTasksResponse = await memberPage.request.get(`http://127.0.0.1:5101/api/workspaces/${workspaceId}/tasks`)
  const memberTasks = await memberTasksResponse.json() as { tasks: Array<{ _id: string; title: string }> }
  const ownerTaskId = memberTasks.tasks.find((task) => task.title === 'Owner task to reassign')?._id
  expect(ownerTaskId).toBeTruthy()
  const deniedDelete = await memberPage.request.delete(`http://127.0.0.1:5101/api/workspaces/${workspaceId}/tasks/${ownerTaskId}`)
  expect(deniedDelete.status()).toBe(403)

  await page.getByRole('button', { name: 'Edit Owner task to reassign' }).click()
  await page.getByLabel('Assignee').selectOption({ label: 'Task Member User' })
  await page.getByRole('button', { name: 'Save changes' }).click()
  const taskAfterReassignmentResponse = await page.request.get(`http://127.0.0.1:5101/api/workspaces/${workspaceId}/tasks/${ownerTaskId}`)
  const taskAfterReassignment = await taskAfterReassignmentResponse.json() as { task: { assignee: { email: string } } }
  expect(taskAfterReassignment.task.assignee.email).toBe(memberEmail)
  await page.getByRole('link', { name: 'My Tasks' }).click()
  await expect(page.getByText('Owner task to reassign')).toHaveCount(0)

  await memberPage.reload()
  await memberPage.goto('/tasks')
  await expect(memberPage.getByText('Owner task to reassign')).toBeVisible()

  await memberPage.goto('/workspace-tasks')
  await memberPage.getByRole('button', { name: 'New task' }).click()
  await memberPage.getByLabel('Title').fill('Member-created task')
  await memberPage.getByRole('button', { name: 'Create task' }).click()
  await expect(memberPage.getByText('Member-created task')).toBeVisible()
  await page.goto('/workspace-tasks')
  await page.getByRole('button', { name: 'Delete Member-created task' }).click()
  await page.getByRole('dialog', { name: 'Delete task?' }).getByRole('button', { name: 'Delete task' }).click()
  await expect(page.getByText('Member-created task')).toHaveCount(0)
  await memberPage.close()
})

test('application routes remain within the viewport at required widths and capture visual QA screenshots', async ({ page }, testInfo) => {
  await register(page, 'Responsive')
  await createWorkspace(page, `Responsive ${Date.now()}`)
  const paths = [
    { path: '/', heading: 'Overview' },
    { path: '/workspace-tasks', heading: 'Workspace tasks' },
    { path: '/members', heading: 'Members' },
    { path: '/settings', heading: 'Settings' },
    { path: '/tasks', heading: 'My Tasks' },
  ]

  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of paths) {
      await page.goto(route.path)
      await expect(page.getByRole('heading', { name: route.heading, exact: true })).toBeVisible()
      const dimensions = await page.evaluate(() => ({
        client: document.documentElement.clientWidth,
        scroll: document.documentElement.scrollWidth,
      }))
      expect(dimensions.scroll, `horizontal overflow on ${route.path} at ${width}px`).toBeLessThanOrEqual(dimensions.client + 1)
      if ([390, 768, 1440].includes(width)) {
        await screenshot(page, testInfo, `visual-${width}-${route.path === '/' ? 'overview' : route.path.slice(1)}`)
      }
    }
  }

  await page.goto('/settings')
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await screenshot(page, testInfo, `visual-${width}-authentication`)
  }

  await register(page, 'Visual Dialog')
  await createWorkspace(page, `Visual ${Date.now()}`)
  await page.setViewportSize({ width: 390, height: 900 })
  await page.getByRole('button', { name: /Current workspace/ }).first().click()
  await page.getByRole('dialog', { name: 'Choose a workspace' }).getByRole('button', { name: 'Create workspace' }).click()
  const createDialog = page.locator('dialog[open]')
  await expect(createDialog).toBeVisible()
  const dialogBounds = await createDialog.boundingBox()
  expect(dialogBounds).not.toBeNull()
  expect(dialogBounds!.x).toBeGreaterThanOrEqual(0)
  expect(dialogBounds!.x + dialogBounds!.width).toBeLessThanOrEqual(391)
  await screenshot(page, testInfo, 'visual-390-create-workspace-dialog')
})
