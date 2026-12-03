import mongoose, { Schema } from 'mongoose'


const membershipSchema=mongoose.Schema({
    user:{
        type:Schema.Types.ObjectId,
        ref:'User',
        required:true,
    },
    workspace:{
        type:Schema.Types.ObjectId,
        ref:'Workspace',
        required:true,
    },
    role:{
        type:String,
        enum:['OWNER','MEMBER'],
        required:true,
    },
},{timestamps:true}
);

membershipSchema.index(
    { user: 1, workspace: 1 }, 
    { unique: true }
);
membershipSchema.index({ workspace: 1 });

const Membership=mongoose.model('Membership',membershipSchema);

export default Membership;