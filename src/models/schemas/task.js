import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
    //Core Task Fields
    taskId:{
        type: String,
        required: true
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
    //Embedded Subtask System
    subtasks: [{
        title:{
            type: String,
            required: [true, 'Subtask title is required'],
            trim: true,
            maxlength: [48, 'Subtask title cannot exceed 48 characters']
        },
        isCompleted: {
            type: Boolean,
            default: false
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        assignedTo:{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },
        completedAt: {
            type: Date
        },
        completedBy:{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        order: {//to maintain order of subtasks
            type: Number,
            default: 0
        }
    }],
    subtasksProgress: {
        completed: {type: Number, default: 0},
        total: {type: Number, default: 0},
        percentage: {type: Number, default: 0}
    }
},{
    timestamps: true //Schema Options

});
//Middleware
//Save trigers when subtask array changes, auto calculates progress metrics
taskSchema.pre('save', function(next){
    if (this.isModified('subtasks')){
        //calculate progress FROM the subtask array
        const total = this.subtasks.length;
        const completed = this.subtasks.filter(st => st.isCompleted).length;
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

        //Update the progress field
        this.subtasksProgress = {completed, total, percentage};

        //Auto Complete parent task if all subtasks are completed
        if (total > 0 && completed === total && this.status !== 4){
            this.status = 4; //set status to Completed
        }
    }

    //appliance auto-unlock logic
    if (this.isModified('status') && this.status === 4 && this.applianceRequired){
        console.log('Appliance should be unlocked for task:', this.id);
    }
    next();
})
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
const task = mongoose.model('task', taskSchema);

export default task;