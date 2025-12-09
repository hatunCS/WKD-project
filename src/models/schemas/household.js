
import mongoose from 'mongoose';

const householdSchema = new mongoose.Schema({
//Household Identification
    householdId:{//unique ID for household
        type: String,
            required: true,
            unique: true,
            index: true
    },
//Unique ID could be inite code!!
    householdName: {//Human Readable name for household
        type: String,
        required: true,
        trim: true
    },

    inviteCode: {//5-character invite code for joining household
        type: String,
        required: false,  // backwards compatibility with existing households
        unique: true,     
        sparse: true,     // Allows multiple null values (for old households without codes)
        uppercase: true,  
        trim: true,
        minlength: 5,
        maxlength: 5
    },

    taskIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'task' }],//An array of IDs referencing tasks in the task collection

    userIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'user' }], //an array of IDs referencing users in the user collection

    adminIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'user' }], //an array of IDs referencing users with admin privledges in this specific household in the users collection

    appliances: [{
        name: {
            type: String,
            required: true,
            trim: true
        
        },
        status: {
            type: Number,
            enum: [0,1,2,3,4],
            required: true,
        },
        lockedBy: {
            taskId:{
                type: mongoose.Schema.Types.ObjectId,
                ref: 'task'
            },
            userId:{
                type: mongoose.Schema.Types.ObjectId,
                ref: 'user'
            },
            lockedAt:{
                type: Date,
                default: Date.now
            }
        },
        category: {
            type: Number,
            enum: [0,1,2,3,4,], //0=washing machine, 1= dishwasher, 2=car, 3=thing, 4= other
            default: 4
        },
        notes:{
            type: String,
            maxlength: 100
        }
    }]
    

},{
    timestamps: true
});
//appliance lookup
householdSchema.index({
    'appliances.name': 1
});
//status filtering
householdSchema.index({
    'appliances.status'
: 1});
//find appliance by task
householdSchema.index({
    'appliances.lockedBy.taskId': 1
});

//Methods for Appliance Mangement

const household = mongoose.model('household', householdSchema);

export default household;