import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import csv from 'csv-parser';

const supabaseUrl = 'https://f0ab70299aa6276dbad53414f4d7ce63a2d767e2.supabase.co';
const supabaseKey = 'sbp_f0ab70299aa6276dbad53414f4d7ce63a2d767e2';

const supabase = createClient(supabaseUrl, supabaseKey);

async function importCSVData() {
  console.log('Starting CSV import...');
  
  const businesses = [];
  
  // Read CSV file
  fs.createReadStream('redlight.help.data.csv')
    .pipe(csv())
    .on('data', (row) => {
      // Clean and transform the data
      const business = {
        id: row.ID,
        post_title: row.post_title,
        post_content: row.post_content,
        street: row.street,
        street2: row.street2 || null,
        city: row.city,
        region: row.region,
        country: row.country,
        zip: row.zip,
        latitude: parseFloat(row.latitude) || null,
        longitude: parseFloat(row.longitude) || null,
        phone: row.phone,
        email: row.email || null,
        website: row.website || null,
        twitter: row.twitter || null,
        facebook: row.facebook || null,
        video: row.video || null,
        special_offers: row.special_offers || null,
        business_hours: row.business_hours || null,
        claimed: row.claimed === 'true' || row.claimed === '1',
        price: row.price || null,
        post_images: row.post_images || null,
        google_maps_url: row.google_maps_url || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      businesses.push(business);
    })
    .on('end', async () => {
      console.log(`Parsed ${businesses.length} businesses from CSV`);
      
      try {
        // Insert data in batches
        const batchSize = 100;
        for (let i = 0; i < businesses.length; i += batchSize) {
          const batch = businesses.slice(i, i + batchSize);
          
          const { data, error } = await supabase
            .from('businesses')
            .upsert(batch, { onConflict: 'id' });
          
          if (error) {
            console.error(`Error inserting batch ${i / batchSize + 1}:`, error);
          } else {
            console.log(`Inserted batch ${i / batchSize + 1} (${batch.length} records)`);
          }
        }
        
        console.log('CSV import completed successfully!');
      } catch (error) {
        console.error('Error during import:', error);
      }
    })
    .on('error', (error) => {
      console.error('Error reading CSV:', error);
    });
}

// Create the businesses table if it doesn't exist
async function createTable() {
  console.log('Creating businesses table...');
  
  const { data, error } = await supabase.rpc('create_businesses_table');
  
  if (error) {
    console.error('Error creating table:', error);
  } else {
    console.log('Table created successfully');
  }
}

// Run the import
importCSVData();
