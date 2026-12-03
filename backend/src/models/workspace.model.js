import mongoose, { Schema } from 'mongoose'


const workspaceSchema=new mongoose.Schema({
    name:{
        type:String,
        trim:true,
        required:true,
    },
    description:{
        type:String,
        trim:true,
    },
    owner:{
        type:Schema.Types.ObjectId,
        ref:'User',
        required:true,
    },
},{timestamps:true})

const Workspace=mongoose.model('Workspace',workspaceSchema);

export default Workspace;