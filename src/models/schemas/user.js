import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({ //Creation of new Schema for user documents
    // Google OAuth Information //Stores google unique id for the user, makes this fieldd mandatory, unique, and search optimized
    googleId: {
        type: String,
        required: true,
        unique: true,
        index: true,
        trim: true,
        validate: {
            validator: function(v) {
            // Google IDs are long alphanumeric strings — adjust pattern as needed
                return /^[a-zA-Z0-9-_]{10,}$/.test(v);
            },
            message: props => `${props.value} is not a valid Google ID!`
    }
},


    // Profile Information
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true, //Prevent duplicate emails with different cases
        trim: true,//remove accidental spaces
        validate: {
            validator: function(email) {
                return /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email);
            },
            message: 'Please enter a valid email address'
        }
    },

    name: {
        type: String,
        required: true,
        trim: true
    },

    firstName: {
        type: String,
        required: true,
        trim: true
    },

    lastName: {
        type: String,
        trim: true
    },

    picture: {
        type: String,
        default: null
    },

    // Account Settings
    //Look at this when integrating backend and frontend
    role: {
        type: String,
        enum: ['user', 'admin', 'developer'],
        default: 'user'
    },

    sysAdmin: {
        type: Boolean,
        default: false
    },

    isBanned: {
        type: Boolean,
        default: false
    },

    isActive: {
        type: Boolean,
        default: true
    },

    // Project-specific data (customize for your project)
    projectData: {
        // Add fields specific to your project needs
        // Examples:
        preferences: {
            theme: { type: String, default: 'light' },
            notifications: { type: Boolean, default: true }
        },
        stats: {
            totalActions: { type: Number, default: 0 },
            completedTasks: { type: Number, default: 0 }
        },

        taskIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'task' }],//An array of IDs referencing tasks in the task collection

        householdIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'household' }],//an array IDs referencing households in the household collection

        inviteIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Invites' }]//an array of IDs referencing invites in the invite collection

        
    
    },

    // Metadata
    lastLogin: {
        type: Date,
        default: Date.now
    },

    loginCount: {
        type: Number,
        default: 1
    }
    
}, {
    timestamps: true, // Adds createdAt and updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Indexes for performance
userSchema.index({ email: 1, googleId: 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ role: 1 });

// Virtual for full name
userSchema.virtual('fullName').get(function() {
    return `${this.firstName} ${this.lastName}`;
});

// Instance methods
userSchema.methods.updateLastLogin = function() {
    this.lastLogin = new Date();
    this.loginCount += 1;
    return this.save();
};

userSchema.methods.updateProjectStats = function(statUpdates) {
    Object.keys(statUpdates).forEach(stat => {
        if (this.projectData.stats[stat] !== undefined) {
            this.projectData.stats[stat] = statUpdates[stat];
        }
    });
    return this.save();
};

// Static methods
userSchema.statics.findByGoogleId = function(googleId) {
    return this.findOne({ googleId });
};

userSchema.statics.findByEmail = function(email) {
    return this.findOne({ email: email.toLowerCase() });
};

userSchema.statics.getActiveUsers = function() {
    return this.find({ isActive: true }).sort({ lastLogin: -1 });
};

// Pre-save middleware
userSchema.pre('save', function(next) {
    // Ensure email is lowercase
    if (this.email) {
        this.email = this.email.toLowerCase();
    }
    next();
});

const User = mongoose.model('User', userSchema);

export default User;