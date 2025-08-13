// In a real application, these rates would likely come from a database
const RATES = {
  VIEW: 0.001, // $0.001 per view
  LIKE: 0.01   // $0.01 per like
};

class RateService {
  static calculateEarnings(views, likes) {
    return (views * RATES.VIEW) + (likes * RATES.LIKE);
  }
  
  static async calculateClaimEarnings(posts) {
    return posts.reduce((sum, post) => {
      return sum + this.calculateEarnings(post.views, post.likes);
    }, 0);
  }
  
  static getCurrentRates() {
    return RATES;
  }
  
  static async updateRates(newRates) {
    if (newRates.VIEW) RATES.VIEW = newRates.VIEW;
    if (newRates.LIKE) RATES.LIKE = newRates.LIKE;
    return RATES;
  }
}

module.exports = RateService;