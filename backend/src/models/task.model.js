import mongoose,{Schema} from 'mongoose'


const taskSchema=mongoose.Schema({
    title:{
        type:String,
        trim:true,
        required:true,
    },
    description:{
        type:String,
        trim:true,
    },
    status:{
        type:String,
        enum:['TODO','IN_PROGRESS','IN_REVIEW','COMPLETED'],
        default:'TODO',
        required:true,
    },
    priority:{
        type:String,
        enum:['LOW','MEDIUM','HIGH'],
        default:'MEDIUM',
        required:true,
    },
    workspace:{
        type:Schema.Types.ObjectId,
        ref:'Workspace',
        required:true,
    },
    assignee:{
        type:Schema.Types.ObjectId,
        ref:'User',
    },
    createdBy:{
        type:Schema.Types.ObjectId,
        ref:'User',
        required:true,
    },
    dueDate:{
        type:Date,
    },
},{timestamps:true}
);

taskSchema.index({ workspace: 1, status: 1 });
taskSchema.index({ workspace: 1, priority: 1 });
taskSchema.index({ workspace: 1, assignee: 1 });
taskSchema.index({ assignee: 1, workspace: 1 });

const Task=mongoose.model('Task',taskSchema);
export default Task;
