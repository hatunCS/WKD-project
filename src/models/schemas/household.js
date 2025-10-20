
import mongoose from 'mongoose';

const householdSchema = new mongoose.Schema({

    householdId:{
        type: String,
            required: true,
            unique: true,
            index: true
    },

    householdName: {
        type: String,
        required: true,
        trim: true
    },

    taskIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tasks' }],//An array of IDs referencing tasks in the task collection

    userIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], //an array of IDs referencing users in the user collection

    adminIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'admins' }], //an array of IDs referencing users with admin privledges in this specific household in the users collection

    resources: [{
        name: {
            type: String,
            required: true
        
        },
        status: {
            type: Boolean,
            required: true
        },
        lockedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Task'
        },
        taskTitle: String
    }]
    

});
const household = mongoose.model('household', householdSchema);

export default household;