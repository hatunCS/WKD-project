import mongoose from 'mongoose';

const testSchema = new mongoose.Schema =({

    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        
    }


});

const test = mongoose.model("Test", testSchema);

export default test;