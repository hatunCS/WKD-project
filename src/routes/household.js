
import { Router } from 'express';
const router = Router();



// GET all tasks for a specific household (All Household Tasks Handler)
router.get('/household/:householdId', async (req, res) => {
    try {
// Step 1: Find the household
        const household = await Household.findOne({
            householdId: req.params.householdId  // Search DB for a doc that has a householdID field that matches the value from req.params.householdId
        });

// If householdID cannot be found in DB, return 404
        if (!household) {
            return res.status(404).json({
                success: false,
                message: 'Household not found'
            });
        }

// Step 2: If the householdID was found, find all the tasks associated with this householdID        
        const tasks = await Task.find({
            '_id': { $in: household.taskIds }
        });

// Step 3: respond with a JSON object that contains:        
        res.json({
            success: true,                                  //A success indicator
            householdName: household.householdName,         //The name of the household
            count: tasks.length,                            //Total # of tasks found
            tasks: tasks                                    // The complete array of the task document (specific to that householdID)
        });

// If any errors occur, handle it like below:
    } catch (error) {
        res.status(500).json({ 
            success: false,                    // Indicates the operation failed
            message: 'Error fetching tasks',   // User-friendly error message
            error: error.message               // Debugging error message
        });
    }
});

// GET details about a specific household
router.get('/:id', async (req, res) => {
    try {
        // Find household by ID
        const household = await Household.findById(req.params.id)
            .populate('userIds', 'name email picture') // Include user details
            .populate('adminIds', 'name email picture') // Include admin details
            .populate('taskIds'); // Include task details
        
        if (!household) { // household doesn't exist in DB
            return res.status(404).json({
                success: false,
                message: 'Household not found'
            });
        }
        
        res.json({
            success: true,
            household: household
        });
        
    } catch (error) { //error fetching household
        res.status(500).json({
            success: false,
            message: 'Error fetching household',
            error: error.message
        });
    }
});

// GET all members of a household (with their roles)
router.get('/:id/members', async (req, res) => {
    try {
        // Step 1: Find the household
        const household = await Household.findById(req.params.id)
            .populate('userIds', 'name email picture firstName lastName')
            .populate('adminIds', '_id'); // Just get admin IDs for comparison
        
        if (!household) {
            return res.status(404).json({
                success: false,
                message: 'Household not found'
            });
        }
        
        // Step 2: Create member array with roles
        const members = household.userIds.map(user => {
            // Check if this user is an admin
            const isAdmin = household.adminIds.some(admin => 
                admin._id.equals(user._id)
            );
            
            return {
                userId: user._id,
                name: user.name,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                picture: user.picture,
                role: isAdmin ? 'admin' : 'resident'
            };
        });
        
        res.json({
            success: true,
            householdId: household._id,
            householdName: household.householdName,
            count: members.length,
            members: members
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching household members',
            error: error.message
        });
    }
});

// POST create new household
router.post('/', (req, res) => {
    // Body would include: { name: "Smith Family", createdBy: userId }
    // Creator automatically becomes admin/head of household
    res.json({ 
        message: 'Create household - placeholder',
        household: {}
    });
});

// PUT update household info (name, settings, etc.)
router.put('/:id', async (req, res) => {
    try {
        // Step 1: Find the household
        const household = await Household.findById(req.params.id);
        
        if (!household) {
            return res.status(404).json({
                success: false,
                message: 'Household not found'
            });
        }
        
        // Step 2: Define which fields are allowed to be updated
        const allowedUpdates = ['householdName'];
        const updates = {};
        
        // Only include fields that are in the request body AND are allowed
        allowedUpdates.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });
        
        // Step 3: Apply updates to household
        Object.keys(updates).forEach(key => {
            household[key] = updates[key];
        });
        
        // Step 4: Save the updated household
        await household.save();
        
        // Step 5: Return updated household
        const updatedHousehold = await Household.findById(req.params.id)
            .populate('userIds', 'name email picture')
            .populate('adminIds', 'name email');
        
        res.json({
            success: true,
            message: 'Household updated successfully',
            household: updatedHousehold
        });
        
    } catch (error) {
        // Handle validation errors
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                error: error.message
            });
        }
        
        res.status(500).json({
            success: false,
            message: 'Error updating household',
            error: error.message
        });
    }
});
//TODO: Generate invite code for household??
// POST add/invite member to household
router.post('/:id/members', (req, res) => {
    // Body: { userId: 10, role: 'resident' }
    res.json({ 
        message: `Add member to household ${req.params.id} - placeholder`,
        household: {}
    });
});

// PUT update member role (promote to admin, demote to resident)
router.put('/:id/members/:userId', async (req, res) => {
    try {
        const { role } = req.body; // 'admin' or 'resident'
        
        // Step 1: Validate role
        if (!role || !['admin', 'resident'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid role. Must be "admin" or "resident"'
            });
        }
        
        // Step 2: Find the household
        const household = await Household.findById(req.params.id);
        
        if (!household) {
            return res.status(404).json({
                success: false,
                message: 'Household not found'
            });
        }
        
        // Step 3: Check if user is a member of this household
        const isMember = household.userIds.some(id => id.equals(req.params.userId));
        
        if (!isMember) {
            return res.status(404).json({
                success: false,
                message: 'User is not a member of this household'
            });
        }
        
        // Step 4: Check if user is currently an admin
        const isCurrentlyAdmin = household.adminIds.some(id => id.equals(req.params.userId));
        
        // Step 5: Update role
        if (role === 'admin') {
            // Promote to admin
            if (!isCurrentlyAdmin) {
                household.adminIds.push(req.params.userId);
            } else {
                return res.status(400).json({
                    success: false,
                    message: 'User is already an admin'
                });
            }
        } else if (role === 'resident') {
            // Demote to resident
            if (isCurrentlyAdmin) {
                // Check if this is the last admin
                if (household.adminIds.length === 1) {
                    return res.status(400).json({
                        success: false,
                        message: 'Cannot demote the last admin. Promote another member to admin first'
                    });
                }
                
                // Remove from adminIds
                household.adminIds = household.adminIds.filter(id => !id.equals(req.params.userId));
            } else {
                return res.status(400).json({
                    success: false,
                    message: 'User is already a resident'
                });
            }
        }
        
        // Step 6: Save the updated household
        await household.save();
        
        // Step 7: Get updated user info
        const user = await User.findById(req.params.userId)
            .select('name email picture firstName lastName');
        
        res.json({
            success: true,
            message: `User ${role === 'admin' ? 'promoted to admin' : 'demoted to resident'}`,
            member: {
                userId: user._id,
                name: user.name,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                picture: user.picture,
                role: role
            }
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating member role',
            error: error.message
        });
    }
});

// DELETE remove member from household
router.delete('/:id/members/:userId', async (req, res) => {
    try {
        // Step 1: Find the household that you wanna delete the member from
        const household = await Household.findById(req.params.id);
        
        if (!household) { //This household doesn't exist
            return res.status(404).json({
                success: false,
                message: 'Household not found'
            });
        }
        
        // Step 2: Check if user is a member of this household
        const isMember = household.userIds.some(id => id.equals(req.params.userId));
        
        if (!isMember) { //member is not a part of this household
            return res.status(404).json({
                success: false,
                message: 'User is not a member of this household'
            });
        }
        
        // Step 3: Check if user is an admin
        const isAdmin = household.adminIds.some(id => id.equals(req.params.userId));
        
        // Step 4: If removing an admin, check if they're are the only
        if (isAdmin && household.adminIds.length === 1) {
            return res.status(400).json({
                success: false,
                message: 'Cannot remove the last/only admin. Transfer admin rights to another member first then try again'
            });
        }
        
        // Step 5: Remove user from household's userIds and adminIds
        household.userIds = household.userIds.filter(id => !id.equals(req.params.userId));
        household.adminIds = household.adminIds.filter(id => !id.equals(req.params.userId));
        
        await household.save();
        
        // Step 6: Remove household from user's householdIds
        const user = await User.findById(req.params.userId);
        
        if (user) {
            user.projectData.householdIds = user.projectData.householdIds.filter(
                id => !id.equals(req.params.id)
            );
            await user.save();
        }
        
        // Step 7: Unassign all household tasks assigned to this user
        await Task.updateMany(
            {
                householdId: req.params.id,
                assignedTo: req.params.userId
            },
            {
                $unset: { assignedTo: "" }
            }
        );
        
        res.json({
            success: true,
            message: 'Member removed from household successfully'
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error removing member from household',
            error: error.message
        });
    }
});

// DELETE household (only admins can do this)
router.delete('/:id', async (req, res) => {
    try {
        // TODO: Get userId from authentication middleware when implemented
        // const userId = req.user.id; // From auth session/token
        
        // TEMPORARY: For testing until we get OAuth up and runnin
        const { userId } = req.body;
        
        if (!userId) {
            return res.status(400).json({
                success: false,
                message: 'userId required for testing (will come from auth session later)'
            });
        }
        
        // Step 1: Find the household
        const household = await Household.findById(req.params.id);
        
        if (!household) {
            return res.status(404).json({
                success: false,
                message: 'Household not found'
            });
        }
        
        // Step 2: Verify user is an admin of this household
        const isAdmin = household.adminIds.some(adminId => adminId.equals(userId));
        
        if (!isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Forbidden: Only household admins can delete this household'
            });
        }
        
        // Step 3: Remove household from all members' householdIds
        await User.updateMany(
            { _id: { $in: household.userIds } },
            { $pull: { 'projectData.householdIds': req.params.id } }
        );
        
        // Step 4: Delete all tasks associated with this household
        await Task.deleteMany({ householdId: req.params.id });
        
        // TODO: Step 5: Delete all invites for this household (when Invite schema exists)

        
        // Step 6: Delete the household
        await Household.findByIdAndDelete(req.params.id);
        
        res.json({
            success: true,
            message: 'Household deleted successfully'
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting household',
            error: error.message
        });
    }
});

export default router;