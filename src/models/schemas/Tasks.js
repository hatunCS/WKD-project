import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: [48]
    },
    status:{
        type: int,
        enum: [0,1,2,3,4],  //'Backlog = 0','To Do = 1', 'In Progress = 2', 'In Review = 3', 'Completed = 4'
        default: 1,
        required: true
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User'}, //Id referencing user in User collectio
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User'}, //Id referencing user in User collectio
    householdId: { type: mongoose.Schema.Types.ObjectId, ref: 'Household', default:null}, //Id referencing household in Household collection
    priority: {
        type: int,
        enum: [1,2,3], //'Low = 1', 'Medium = 2', 'High = 3'
        default: 2
    },
    dueDate: {
        type: Date,
        default: null
    },
    description:{
        type: String,
        default: '',
        maxlength: [100]
    },
    linkedResource: {
        type:String,
        default: ''
    },

});
const task = mongoose.model('task', taskSchema);

export default task;