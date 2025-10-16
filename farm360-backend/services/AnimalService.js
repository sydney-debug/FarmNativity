const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

class AnimalService {
    async getAnimals(userId) {
        try {
            const { data, error } = await supabase
                .from('animals')
                .select('*')
                .eq('owner_id', userId)
                .order('created_at', { ascending: false });

            if (error) {
                throw new Error(error.message);
            }

            return {
                success: true,
                animals: data
            };
        } catch (error) {
            throw new Error(`Failed to fetch animals: ${error.message}`);
        }
    }

    async getAnimalById(animalId, userId) {
        try {
            const { data, error } = await supabase
                .from('animals')
                .select('*')
                .eq('id', animalId)
                .eq('owner_id', userId)
                .single();

            if (error) {
                throw new Error(error.message);
            }

            return {
                success: true,
                animal: data
            };
        } catch (error) {
            throw new Error(`Failed to fetch animal: ${error.message}`);
        }
    }

    async createAnimal(animalData, userId) {
        try {
            const { data, error } = await supabase
                .from('animals')
                .insert({
                    ...animalData,
                    owner_id: userId
                })
                .select()
                .single();

            if (error) {
                throw new Error(error.message);
            }

            // Log the action
            await this.logAction('animals', data.id, 'INSERT', null, data, userId);

            return {
                success: true,
                animal: data
            };
        } catch (error) {
            throw new Error(`Failed to create animal: ${error.message}`);
        }
    }

    async updateAnimal(animalId, updateData, userId) {
        try {
            // Get current data for logging
            const { data: currentData } = await supabase
                .from('animals')
                .select('*')
                .eq('id', animalId)
                .eq('owner_id', userId)
                .single();

            const { data, error } = await supabase
                .from('animals')
                .update(updateData)
                .eq('id', animalId)
                .eq('owner_id', userId)
                .select()
                .single();

            if (error) {
                throw new Error(error.message);
            }

            // Log the action
            await this.logAction('animals', animalId, 'UPDATE', currentData, data, userId);

            return {
                success: true,
                animal: data
            };
        } catch (error) {
            throw new Error(`Failed to update animal: ${error.message}`);
        }
    }

    async deleteAnimal(animalId, userId) {
        try {
            // Get current data for logging
            const { data: currentData } = await supabase
                .from('animals')
                .select('*')
                .eq('id', animalId)
                .eq('owner_id', userId)
                .single();

            const { error } = await supabase
                .from('animals')
                .delete()
                .eq('id', animalId)
                .eq('owner_id', userId);

            if (error) {
                throw new Error(error.message);
            }

            // Log the action
            await this.logAction('animals', animalId, 'DELETE', currentData, null, userId);

            return {
                success: true,
                message: 'Animal deleted successfully'
            };
        } catch (error) {
            throw new Error(`Failed to delete animal: ${error.message}`);
        }
    }

    async addHealthRecord(animalId, healthData, userId) {
        try {
            const { data, error } = await supabase
                .from('animal_health_records')
                .insert({
                    ...healthData,
                    animal_id: animalId
                })
                .select()
                .single();

            if (error) {
                throw new Error(error.message);
            }

            // Log the action
            await this.logAction('animal_health_records', data.id, 'INSERT', null, data, userId);

            return {
                success: true,
                healthRecord: data
            };
        } catch (error) {
            throw new Error(`Failed to add health record: ${error.message}`);
        }
    }

    async getHealthRecords(animalId, userId) {
        try {
            // First verify the animal belongs to the user
            const { data: animal } = await supabase
                .from('animals')
                .select('id')
                .eq('id', animalId)
                .eq('owner_id', userId)
                .single();

            if (!animal) {
                throw new Error('Animal not found or access denied');
            }

            const { data, error } = await supabase
                .from('animal_health_records')
                .select(`
                    *,
                    vets (
                        full_name,
                        specialty
                    )
                `)
                .eq('animal_id', animalId)
                .order('visit_date', { ascending: false });

            if (error) {
                throw new Error(error.message);
            }

            return {
                success: true,
                healthRecords: data
            };
        } catch (error) {
            throw new Error(`Failed to fetch health records: ${error.message}`);
        }
    }

    async logAction(tableName, recordId, action, oldValues, newValues, userId) {
        try {
            await supabase
                .from('audit_logs')
                .insert({
                    table_name: tableName,
                    record_id: recordId,
                    action,
                    old_values: oldValues,
                    new_values: newValues,
                    user_id: userId
                });
        } catch (error) {
            console.error('Failed to log action:', error);
        }
    }
}

module.exports = AnimalService;
