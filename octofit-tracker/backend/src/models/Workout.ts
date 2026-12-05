import { Schema, model } from 'mongoose';

const workoutSchema = new Schema({
  title: { type: String, required: [true, 'Workout title is required'] },
  focus: { type: String, required: [true, 'Workout focus is required'] },
  minutes: { type: Number, required: [true, 'Workout duration is required'] },
  difficulty: { type: String, required: [true, 'Workout difficulty is required'] },
});

export const Workout = model('Workout', workoutSchema);
