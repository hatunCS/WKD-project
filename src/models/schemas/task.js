import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
    //Core Task Fields
    taskId:{
        type: String,
        required: true,
        // TODO: should we auto-generate an auto-incremented taskId? maybe using something like mongoose-sequence?
    },
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: [48]
    },
    status:{
        type: Number,
        enum: [0,1,2,3,4],  //'Backlog = 0','To Do = 1', 'In Progress = 2', 'In Review = 3', 'Completed = 4'
        default: 1,
        required: true
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'user'}, //Id referencing user in User collectio
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user'}, //Id referencing user in User collectio
    householdId: { type: mongoose.Schema.Types.ObjectId, ref: 'household', default:null}, //Id referencing household in Household collection
    priority: {
        type: Number,
        enum: [0,1,2,3], //'Low = 1', 'Medium = 2', 'High = 3'
        default: 0 //0 for undefined priority*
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
        type: String,
        default: ''
    },
    //Appliance Management Fields
    applianceRequired:{
        type: String,
        default: null
    },
    applianceLockId:{
        type: mongoose.Schema.Types.ObjectId
    },
    //Subtask System
    isSubtask: {
        type: Boolean,
        default: false
    },
    parentTaskId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'task',
        default: null
    }

},{
    timestamps: true //Schema Options

});

// Virtual properties to convert numeric values to human readable. Computed on the fly
taskSchema.virtual('statusText').get(function() {
  const statusMap = {0: 'Backlog', 1: 'To Do', 2: 'In Progress', 3: 'In Review', 4: 'Completed'};
  return statusMap[this.status];
});
taskSchema.index({householdId: 1, status: 1})

taskSchema.virtual('priorityText').get(function(){
    const priorityMap = {
        1: 'low',
        2: 'medium',
        3: 'high'
    };
    return priorityMap[this.priority];
});

taskSchema.index({title: 'text', description: 'text'});

const task = mongoose.model('task', taskSchema);

export default task;