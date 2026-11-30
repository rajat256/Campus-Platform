import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    website: {
      type: String,
      trim: true,
    },
    industry: {
      type: String,
      trim: true,
    },
    headquarters: {
      type: String,
      trim: true,
    },
    logo: {
      url: {
        type: String,
        default: null,
      },
      publicId: {
        type: String,
        default: null,
      },
    },
    contacts: [
      {
        name: {
          type: String,
          required: true,
          trim: true,
        },
        email: {
          type: String,
          required: true,
          trim: true,
        },
        phone: {
          type: String,
          trim: true,
        },
        designation: {
          type: String,
          trim: true,
        },
      },
    ],
    tier: {
      type: String,
      enum: ['Tier 1', 'Tier 2', 'Tier 3', 'Dream', 'Super Dream'],
      default: 'Tier 1',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    recruiters: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
  },
  {
    timestamps: true,
  }
);

companySchema.index({ isActive: 1, name: 1, _id: 1 });
companySchema.index({ isActive: 1, industry: 1, name: 1, _id: 1 });

const Company = mongoose.model('Company', companySchema);

export default Company;
