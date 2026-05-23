import mongoose from 'mongoose';
const {Schema} = mongoose;


const MIN_YEAR_FOUNDED = 1600;
const MAX_YEAR_FOUNDED = new Date().getFullYear();
const MIN_NUMBER_OF_LOCATIONS = 1;

const brandSchema = new Schema({
	brandName: {
		type: String,
		required: [true, 'Brand name is required'],
		trim: true,
	},
	yearFounded: {
		type: Number,
		required: [true, 'Year founded is required'],
		min: [1600, 'Year founded seems too old'],
		max: [new Date().getFullYear(), 'Year founded cannot be in the future'],
	},
	headquarters: {
		type: String,
		required: [true, 'Headquarters location is required'],
		trim: true,
	},
	numberOfLocations: {
		type: Number,
		required: [true, 'Number of locations is required'],
		min: [1, 'There should be at least one location'],
	},
}, {
	timestamps: true,
});



export { brandSchema, MIN_YEAR_FOUNDED, MAX_YEAR_FOUNDED, MIN_NUMBER_OF_LOCATIONS };
