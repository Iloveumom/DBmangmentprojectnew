const sequelize=require("../utils/db_connection");
const getDynamicModel=require("../models/dynmic_model");
const createTable =async(req, res) => 
{
       try {
        const { tableName, fields } = req.body;
        const Model = getDynamicModel(tableName, fields);
        await Model.sync(); // ✅ creates table
        res.json({ message: "Table created successfully" });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
const insertRecord = async (req, res) => {
    try {
        const tableName = req.params.table;
        const data = req.body;

        // ⚠ Field list frontend se aayegi ya DB se
        const fields = Object.keys(data).map(k => ({
            name: k,
            type: "VARCHAR"
        }));

        const Model = getDynamicModel(tableName, fields);

        const result = await Model.create(data); 

        res.json({
            message: "Record inserted successfully",
            data: result
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
// GET /api/tables
const getAllTables = async (req, res) => {
    try {
        const [tables] = await sequelize.query("SHOW TABLES");

        if (!tables || tables.length === 0) {
            return res.json({ tables: false }); // ✅ no tables
        }

        // return array of table names
        res.json({ tables: tables.map(t => Object.values(t)[0]) });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/tables/:tableName
const getTableData = async (req, res) => {
    try {
        const { tableName } = req.params;

        // get columns
        const [columns] = await sequelize.query(`DESCRIBE ${tableName}`);
        // get data
        const [data] = await sequelize.query(`SELECT * FROM ${tableName}`);

        res.json({
            columns: columns.map(c => c.Field),
            data
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
// DELETE record by id
const deleteRecord = async (req, res) => {
    const { tableName, id } = req.params;

    try {
        // dynamically get fields from table
        const [columns] = await sequelize.query(`DESCRIBE ${tableName}`);

        // map columns to dynamic model fields
        const fields = columns.map(c => {
            let type;
            if (c.Type.startsWith("int")) type = "INT";
            else if (c.Type.startsWith("varchar")) type = "VARCHAR";
            else if (c.Type.startsWith("date")) type = "DATE";
            else type = "VARCHAR";
            return { name: c.Field, type };
        });

        // get dynamic model
        const Model = getDynamicModel(tableName, fields);

        const record = await Model.findByPk(id);
        if (!record) return res.status(404).json({ error: "Record not found" });

        await record.destroy();
        res.json({ message: "Record deleted successfully" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};



module.exports={createTable,insertRecord,getAllTables,getTableData,deleteRecord};
