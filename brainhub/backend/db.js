import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root', 
  password: '10desep2004',
  database: 'brainhub_db'
});

export default pool;
