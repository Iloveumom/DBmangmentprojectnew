let selectedTable = ""; // default blank
loadTables();

async function loadTables() {
    try {
        const res = await axios.get("http://localhost:3000/api/tables");
        const tables = res.data.tables;

        const ul = document.querySelector(".sidebar ul");
        ul.innerHTML = "";

        if (tables && tables.length > 0) {
            // set selectedTable to first table if not already set
            if (!selectedTable) selectedTable = tables[0];

            tables.forEach(t => {
                const li = document.createElement("li");
                li.className = "list-group-item";
                li.textContent = t;
                li.onclick = () => selectTable(t);
                if (t === selectedTable) li.classList.add("active"); // highlight
                ul.appendChild(li);
            });

            // load first or selected table data
            selectTable(selectedTable);

        } else {
            // no tables exist
            selectedTable = "";
            ul.innerHTML = "<li class='list-group-item text-muted'>No tables found</li>";

            const thead = document.querySelector(".table thead tr");
            const tbody = document.getElementById("tableBody");
            thead.innerHTML = "";
            tbody.innerHTML = "";
        }
    } catch (err) {
        console.error(err);
    }
}

// Load selected table data
async function selectTable(tableName) {
    selectedTable = tableName;

    // highlight selected
    document.querySelectorAll(".sidebar ul li").forEach(li => {
        li.classList.remove("active");
        if (li.textContent === tableName) li.classList.add("active");
    });

    try {
        const res = await axios.get(`http://localhost:3000/api/tables/${tableName}`);
        const columns = res.data.columns;
        const data = res.data.data;

        // update table header
        const thead = document.querySelector(".table thead tr");
        thead.innerHTML = "";
        columns.forEach(c => {
            const th = document.createElement("th");
            th.textContent = c;
            thead.appendChild(th);
        });

        // update table body
        const tbody = document.getElementById("tableBody");
        tbody.innerHTML = "";
        data.forEach(row => {
            const tr = document.createElement("tr");
                        columns.forEach(col => {
                    const td = document.createElement("td");
                    td.textContent = row[col] ?? "";
                    tr.appendChild(td);
                });

                // Add delete button
                const td = document.createElement("td");
                const btn = document.createElement("button");
                btn.className = "btn btn-danger btn-sm";
                btn.textContent = "Delete";
                btn.onclick = () => deleteRecord(row.id); // call deleteRecord with row id
                td.appendChild(btn);
                tr.appendChild(td);

            tbody.appendChild(tr);
        });

        // dynamically generate insert modal inputs
        generateInsertModal(columns);

    } catch (err) {
        console.error(err);
    }
}

// Generate Insert Modal Inputs dynamically
function generateInsertModal(columns) {
    const modalBody = document.querySelector("#insertDataModal .modal-body");
    modalBody.innerHTML = "";

    columns.forEach(col => {
        if (col === "id" || col === "createdAt" || col === "updatedAt") return; // skip auto columns

        const input = document.createElement("input");
        input.className = "form-control mb-2";
        input.placeholder = col;
        input.id = col;
        modalBody.appendChild(input);
    });
}

// Insert Record into selected table
async function insertRecord() {
    const inputs = document.querySelectorAll("#insertDataModal input");
    const data = {};

    inputs.forEach(input => {
        if (input.value.trim() !== "") data[input.id] = input.value.trim();
    });

    if (Object.keys(data).length === 0) {
        alert("Fill at least one field!");
        return;
    }

    try {
        await axios.post(`http://localhost:3000/api/insert/${selectedTable}`, data);
        alert("Record inserted successfully");
        // reload table
        selectTable(selectedTable);

        const modal = bootstrap.Modal.getInstance(document.getElementById("insertDataModal"));
        modal.hide();

    } catch (err) {
        console.error(err);
        alert(err.response ? err.response.data.error : err.message);
    }
}


function addField() {
    const fields = document.getElementById("fields");

    const div = document.createElement("div");
    div.className = "field-row";

    div.innerHTML = `
        <input type="text" placeholder="Field name">
        <select>
            <option>INT</option>
            <option>VARCHAR</option>
            <option>DATE</option>
        </select>
    `;

    fields.appendChild(div);
}
async function createTable() {
    const tableName = document.getElementById("tableName").value;
    const rows = document.querySelectorAll(".field-row");

    const fields = Array.from(rows)
        .map(r => {
            const name = r.children[0].value.trim();
            const type = r.children[1].value;
            if (!name) return null;
            return { name, type };
        })
        .filter(f => f !== null);

    if (!tableName || fields.length === 0) {
        alert("Table name and at least one field are required!");
        return;
    }

    try {
        const res = await axios.post("http://localhost:3000/api/createtable", {
            tableName,
            fields
        });
        alert(res.data.message);

        const modal = bootstrap.Modal.getInstance(
            document.getElementById("createTableModal")
        );
        modal.hide();
        loadTables();

    } catch (err) {
        console.error(err);
        alert(err.response ? err.response.data.error : err.message);
    }
}
async function deleteRecord(id) {
    if (!confirm("Are you sure you want to delete this record?")) return;

    try {
        await axios.delete(`http://localhost:3000/api/delete/${selectedTable}/${id}`);
        alert("Record deleted successfully");
        selectTable(selectedTable); // reload table
    } catch (err) {
        console.error(err.mee);
        console.log(err.response ? err.response.data.error : err.message);
    }
}
