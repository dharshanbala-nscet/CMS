import pool from "./db/db.js";

try {
  // Alter fee_structures table
  console.log("Checking and altering fee_structures...");
  const [fsCols] = await pool.query("DESCRIBE fee_structures;");
  const fsFields = fsCols.map(c => c.Field);

  if (!fsFields.includes("year_of_study")) {
    await pool.query("ALTER TABLE fee_structures ADD COLUMN year_of_study INT DEFAULT 1;");
    console.log("Added column: year_of_study to fee_structures");
  }
  if (!fsFields.includes("uniform_fee")) {
    await pool.query("ALTER TABLE fee_structures ADD COLUMN uniform_fee DECIMAL(10,2) DEFAULT 0;");
    console.log("Added column: uniform_fee to fee_structures");
  }
  if (!fsFields.includes("sports_uniform_fee")) {
    await pool.query("ALTER TABLE fee_structures ADD COLUMN sports_uniform_fee DECIMAL(10,2) DEFAULT 0;");
    console.log("Added column: sports_uniform_fee to fee_structures");
  }
  if (!fsFields.includes("exam_fee")) {
    await pool.query("ALTER TABLE fee_structures ADD COLUMN exam_fee DECIMAL(10,2) DEFAULT 0;");
    console.log("Added column: exam_fee to fee_structures");
  }

  // Alter student_fees table
  console.log("Checking and altering student_fees...");
  const [sfCols] = await pool.query("DESCRIBE student_fees;");
  const sfFields = sfCols.map(c => c.Field);

  if (!sfFields.includes("year_of_study")) {
    await pool.query("ALTER TABLE student_fees ADD COLUMN year_of_study INT DEFAULT 1;");
    console.log("Added column: year_of_study to student_fees");
  }
  if (!sfFields.includes("uniform_fee")) {
    await pool.query("ALTER TABLE student_fees ADD COLUMN uniform_fee DECIMAL(10,2) DEFAULT 0;");
    console.log("Added column: uniform_fee to student_fees");
  }
  if (!sfFields.includes("sports_uniform_fee")) {
    await pool.query("ALTER TABLE student_fees ADD COLUMN sports_uniform_fee DECIMAL(10,2) DEFAULT 0;");
    console.log("Added column: sports_uniform_fee to student_fees");
  }
  if (!sfFields.includes("exam_fee")) {
    await pool.query("ALTER TABLE student_fees ADD COLUMN exam_fee DECIMAL(10,2) DEFAULT 0;");
    console.log("Added column: exam_fee to student_fees");
  }

  // Set default values for student_fees itemized fields (spread other_fees)
  // For safety, let's set uniform_fee = 6000, sports_uniform_fee = 2500, exam_fee = 1500 if other_fees > 0
  await pool.query(`
    UPDATE student_fees 
    SET uniform_fee = 6000, sports_uniform_fee = 2500, exam_fee = 1500 
    WHERE other_fees > 0 AND uniform_fee = 0 AND sports_uniform_fee = 0 AND exam_fee = 0;
  `);

  console.log("Database migrations successfully executed!");
  process.exit(0);
} catch (error) {
  console.error("Migration failed:", error);
  process.exit(1);
}
