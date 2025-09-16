import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';

// Database interface
interface BookingData {
  id?: number;
  calendlyEventUri: string;
  calendlyInviteeUri: string;
  eventTypeName: string;
  startTime: string;
  endTime: string;
  timezone: string;
  location?: string;
  inviteeName: string;
  inviteeEmail: string;
  inviteePhone?: string;
  
  // Form data
  formName: string;
  formEmail: string;
  formPhone: string;
  companySize: string;
  companySizeOther?: string;
  role: string;
  roleOther?: string;
  aiPlatforms: string;
  currentTools: string;
  useCases: string;
  useCasesOther?: string;
  interestReasons: string;
  interestReasonsOther?: string;
  discoverySource: string;
  discoverySourceOther?: string;
  industry: string;
  
  // Metadata
  createdAt: string;
  userAgent?: string;
  referrer?: string;
  uniqueId?: string;
}

class Database {
  private db: sqlite3.Database | null = null;
  private dbPath: string;

  constructor() {
    this.dbPath = path.join(process.cwd(), 'database', 'calendly_data.db');
    this.ensureDatabaseDirectory();
  }

  private ensureDatabaseDirectory() {
    const dbDir = path.dirname(this.dbPath);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
  }

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) {
          console.error('Error opening database:', err);
          reject(err);
        } else {
          console.log('Connected to SQLite database');
          this.initializeTables().then(resolve).catch(reject);
        }
      });
    });
  }

  private async initializeTables(): Promise<void> {
    if (!this.db) throw new Error('Database not connected');

    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        calendlyEventUri TEXT NOT NULL,
        calendlyInviteeUri TEXT NOT NULL,
        eventTypeName TEXT NOT NULL,
        startTime TEXT NOT NULL,
        endTime TEXT NOT NULL,
        timezone TEXT NOT NULL,
        location TEXT,
        inviteeName TEXT NOT NULL,
        inviteeEmail TEXT NOT NULL,
        inviteePhone TEXT,
        
        -- Form data
        formName TEXT NOT NULL,
        formEmail TEXT NOT NULL,
        formPhone TEXT NOT NULL,
        companySize TEXT NOT NULL,
        companySizeOther TEXT,
        role TEXT NOT NULL,
        roleOther TEXT,
        aiPlatforms TEXT NOT NULL,
        currentTools TEXT NOT NULL,
        useCases TEXT NOT NULL,
        useCasesOther TEXT,
        interestReasons TEXT NOT NULL,
        interestReasonsOther TEXT,
        discoverySource TEXT NOT NULL,
        discoverySourceOther TEXT,
        industry TEXT NOT NULL,
        
        -- Metadata
        createdAt TEXT NOT NULL,
        userAgent TEXT,
        referrer TEXT,
        uniqueId TEXT,
        
        UNIQUE(calendlyEventUri, calendlyInviteeUri)
      )
    `;

    return new Promise((resolve, reject) => {
      this.db!.run(createTableSQL, (err) => {
        if (err) {
          console.error('Error creating table:', err);
          reject(err);
        } else {
          console.log('Database table initialized');
          // Add uniqueId column if it doesn't exist (migration)
          this.addUniqueIdColumn().then(resolve).catch(reject);
        }
      });
    });
  }

  private async addUniqueIdColumn(): Promise<void> {
    if (!this.db) throw new Error('Database not connected');

    // Check if uniqueId column exists
    const checkColumnSQL = `PRAGMA table_info(bookings)`;
    
    return new Promise((resolve, reject) => {
      this.db!.all(checkColumnSQL, [], (err, rows: any[]) => {
        if (err) {
          console.error('Error checking table structure:', err);
          reject(err);
          return;
        }

        // Check if uniqueId column exists
        const hasUniqueIdColumn = rows.some(row => row.name === 'uniqueId');
        
        if (!hasUniqueIdColumn) {
          console.log('Adding uniqueId column to existing table...');
          const addColumnSQL = `ALTER TABLE bookings ADD COLUMN uniqueId TEXT`;
          
          this.db!.run(addColumnSQL, (err) => {
            if (err) {
              console.error('Error adding uniqueId column:', err);
              reject(err);
            } else {
              console.log('uniqueId column added successfully');
              resolve();
            }
          });
        } else {
          console.log('uniqueId column already exists');
          resolve();
        }
      });
    });
  }

  async insertBooking(data: BookingData): Promise<number> {
    if (!this.db) throw new Error('Database not connected');

    const insertSQL = `
      INSERT OR REPLACE INTO bookings (
        calendlyEventUri, calendlyInviteeUri, eventTypeName, startTime, endTime, timezone, location,
        inviteeName, inviteeEmail, inviteePhone,
        formName, formEmail, formPhone, companySize, companySizeOther, role, roleOther,
        aiPlatforms, currentTools, useCases, useCasesOther, interestReasons, interestReasonsOther,
        discoverySource, discoverySourceOther, industry,
        createdAt, userAgent, referrer, uniqueId
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      data.calendlyEventUri, data.calendlyInviteeUri, data.eventTypeName, data.startTime, data.endTime, data.timezone, data.location,
      data.inviteeName, data.inviteeEmail, data.inviteePhone,
      data.formName, data.formEmail, data.formPhone, data.companySize, data.companySizeOther, data.role, data.roleOther,
      data.aiPlatforms, data.currentTools, data.useCases, data.useCasesOther, data.interestReasons, data.interestReasonsOther,
      data.discoverySource, data.discoverySourceOther, data.industry,
      data.createdAt, data.userAgent, data.referrer, data.uniqueId
    ];

    return new Promise((resolve, reject) => {
      this.db!.run(insertSQL, values, function(err) {
        if (err) {
          console.error('Error inserting booking:', err);
          reject(err);
        } else {
          console.log(`Booking inserted with ID: ${this.lastID}`);
          resolve(this.lastID);
        }
      });
    });
  }

  async getBooking(id: number): Promise<BookingData | null> {
    if (!this.db) throw new Error('Database not connected');

    const getSQL = 'SELECT * FROM bookings WHERE id = ?';

    return new Promise((resolve, reject) => {
      this.db!.get(getSQL, [id], (err, row: BookingData | undefined) => {
        if (err) {
          console.error('Error getting booking:', err);
          reject(err);
        } else {
          resolve(row || null);
        }
      });
    });
  }

  async getBookingByUniqueId(uniqueId: string): Promise<BookingData | null> {
    if (!this.db) throw new Error('Database not connected');

    const getSQL = 'SELECT * FROM bookings WHERE uniqueId = ?';

    return new Promise((resolve, reject) => {
      this.db!.get(getSQL, [uniqueId], (err, row: BookingData | undefined) => {
        if (err) {
          console.error('Error getting booking by unique ID:', err);
          reject(err);
        } else {
          resolve(row || null);
        }
      });
    });
  }

  async getAllBookings(): Promise<BookingData[]> {
    if (!this.db) throw new Error('Database not connected');

    const getAllSQL = 'SELECT * FROM bookings ORDER BY createdAt DESC';

    return new Promise((resolve, reject) => {
      this.db!.all(getAllSQL, [], (err, rows: BookingData[]) => {
        if (err) {
          console.error('Error getting all bookings:', err);
          reject(err);
        } else {
          resolve(rows || []);
        }
      });
    });
  }

  async getBookingsByDateRange(startDate: string, endDate: string): Promise<BookingData[]> {
    if (!this.db) throw new Error('Database not connected');

    const getByDateSQL = 'SELECT * FROM bookings WHERE startTime BETWEEN ? AND ? ORDER BY startTime DESC';

    return new Promise((resolve, reject) => {
      this.db!.all(getByDateSQL, [startDate, endDate], (err, rows: BookingData[]) => {
        if (err) {
          console.error('Error getting bookings by date range:', err);
          reject(err);
        } else {
          resolve(rows || []);
        }
      });
    });
  }

  async close(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.db) {
        this.db.close((err) => {
          if (err) {
            console.error('Error closing database:', err);
            reject(err);
          } else {
            console.log('Database connection closed');
            resolve();
          }
        });
      } else {
        resolve();
      }
    });
  }
}

// Create singleton instance
const database = new Database();

export { database, type BookingData };
