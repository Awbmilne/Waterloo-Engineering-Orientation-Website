// Basic environment flags
const isProduction = (['production', 'staging'].includes(process.env.NODE_ENV))
const isStaging = process.env.NODE_ENV === 'staging'
const isDevelopment = process.env.NODE_ENV === 'development'

export default {isProduction, isStaging, isDevelopment};
