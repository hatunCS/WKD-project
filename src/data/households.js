export const households = [
    {
        _id: "household001",
        householdId: "household001",
        householdName: "The Chen-Martinez Family",
        taskIds: ["task001", "task002", "task003", "task004", "task005", "task006", "task007", "task008", "task009", "task010", "task011", "task012", "task013", "task014", "task015", "task016", "task017", "task018", "task019", "task020"],
        userIds: ["user001", "user002", "user003", "user009"],
        adminIds: ["user001", "user002"],
        appliances: [
            {
                name: "Front Load Washer",
                status: 0,
                lockedBy: {
                    taskId: null,
                    userId: null,
                    lockedAt: null
                },
                category: 0,
                notes: "Energy efficient model"
            },
            {
                name: "Dishwasher",
                status: 0,
                lockedBy: {
                    taskId: null,
                    userId: null,
                    lockedAt: null
                },
                category: 1,
                notes: "Check filter monthly"
            },
            {
                name: "Honda Civic",
                status: 1,
                lockedBy: {
                    taskId: "task002",
                    userId: "user001",
                    lockedAt: new Date("2025-10-31")
                },
                category: 2,
                notes: "Due for oil change"
            }
        ]
    },
    {
        _id: "household002",
        householdId: "household002",
        householdName: "Johnson-Brown Residence",
        taskIds: ["task021", "task022", "task023", "task024", "task025", "task026", "task027", "task028", "task029", "task030", "task031", "task032", "task033", "task034", "task035", "task036", "task037", "task038", "task039", "task040"],
        userIds: ["user004", "user005", "user006"],
        adminIds: ["user004"],
        appliances: [
            {
                name: "Top Load Washer",
                status: 2,
                lockedBy: {
                    taskId: "task025",
                    userId: "user005",
                    lockedAt: new Date("2025-10-31")
                },
                category: 0,
                notes: "Needs maintenance"
            },
            {
                name: "Toyota Camry",
                status: 0,
                lockedBy: {
                    taskId: null,
                    userId: null,
                    lockedAt: null
                },
                category: 2,
                notes: "Recently serviced"
            }
        ]
    },
    {
        _id: "household003",
        householdId: "household003",
        householdName: "College Apartment - Oak Street",
        taskIds: ["task041", "task042", "task043", "task044", "task045", "task046", "task047", "task048", "task049", "task050", "task051", "task052", "task053", "task054", "task055", "task056", "task057", "task058", "task059", "task060"],
        userIds: ["user007", "user008", "user010"],
        adminIds: ["user007", "user008"],
        appliances: [
            {
                name: "Shared Washer",
                status: 0,
                lockedBy: {
                    taskId: null,
                    userId: null,
                    lockedAt: null
                },
                category: 0,
                notes: "In basement"
            }
        ]
    }
];