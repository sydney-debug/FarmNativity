const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

class VetService {
    async getVets(userId) {
        try {
            const { data, error } = await supabase
                .from('vets')
                .select(`
                    *,
                    users (
                        full_name,
                        phone,
                        email
                    )
                `)
                .order('created_at', { ascending: false });

            if (error) {
                throw new Error(error.message);
            }

            return {
                success: true,
                vets: data
            };
        } catch (error) {
            throw new Error(`Failed to fetch vets: ${error.message}`);
        }
    }

    async findNearbyVets(latitude, longitude, radiusKm = 50) {
        try {
            // Get all vets with their locations
            const { data: vets, error } = await supabase
                .from('vets')
                .select(`
                    *,
                    users (
                        full_name,
                        phone,
                        email
                    )
                `);

            if (error) {
                throw new Error(error.message);
            }

            // Calculate distances and filter by radius
            const nearbyVets = vets
                .map(vet => {
                    if (vet.latitude && vet.longitude) {
                        const distance = this.calculateDistance(
                            latitude,
                            longitude,
                            vet.latitude,
                            vet.longitude
                        );

                        return {
                            ...vet,
                            distance: Math.round(distance * 100) / 100 // Round to 2 decimal places
                        };
                    }
                    return null;
                })
                .filter(vet => vet && vet.distance <= radiusKm)
                .sort((a, b) => a.distance - b.distance);

            return {
                success: true,
                vets: nearbyVets
            };
        } catch (error) {
            throw new Error(`Failed to find nearby vets: ${error.message}`);
        }
    }

    async registerVet(vetData, userId) {
        try {
            const { data, error } = await supabase
                .from('vets')
                .insert({
                    ...vetData,
                    id: userId
                })
                .select()
                .single();

            if (error) {
                throw new Error(error.message);
            }

            return {
                success: true,
                vet: data
            };
        } catch (error) {
            throw new Error(`Failed to register vet: ${error.message}`);
        }
    }

    async updateVetProfile(vetData, userId) {
        try {
            const { data, error } = await supabase
                .from('vets')
                .update(vetData)
                .eq('id', userId)
                .select()
                .single();

            if (error) {
                throw new Error(error.message);
            }

            return {
                success: true,
                vet: data
            };
        } catch (error) {
            throw new Error(`Failed to update vet profile: ${error.message}`);
        }
    }

    // Calculate distance between two GPS coordinates using Haversine formula
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth's radius in kilometers
        const dLat = this.toRadians(lat2 - lat1);
        const dLon = this.toRadians(lon2 - lon1);

        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);

        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c;
    }

    toRadians(degrees) {
        return degrees * (Math.PI / 180);
    }
}

module.exports = VetService;
