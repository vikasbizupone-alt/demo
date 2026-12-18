import { API } from "./apiConfig";
export { ImageBaseURL } from "./apiConfig";

const apiLayout = {
  // Authentication
  adminLogin: `${API.AUTH}/Account/AdminLogin`,
  userLogin: `${API.AUTH}/Account/UserLogin`,
  refresh: `${API.AUTH}/Account/refresh-token`,
  logout: `${API.AUTH}/Account/logout`,

  // User
  getUserProfile: `${API.USERS}/User/getUserProfile`,
  register: `${API.USERS}/User/Registration`,
  emailVerification: `${API.USERS}/User/email-otp-verification`,
  emailResendOtp: `${API.USERS}/User/email-otp-resend`,
  getAllCountries: `${API.USERS}/User/AllCountries`,

  // Webfront
  // filterApi: `${API.WEBFRONT}/Home/GetDDLMaster`,

  // Masters
  filterApi: `${API.BIZTAV}/StockBalance/GetDDLMaster`,
  bodyTypesApi: `${API.BIZTAV}/StockBalance/BiztavBodyTypes`,
  brandProductsApi: `${API.BIZTAV}/StockBalance/BiztavBrandProducts`,
  productListing: `${API.BIZTAV}/StockBalance/BiztavProductList`,
   productDetailsByProduct: `${API.BIZTAV}/StockBalance/BiztavProductDetailsByPId`,
  addBiddingRequest: `${API.BIZTAV}/Bidding/BiddingRequest`,
  addBiddingRemark: `${API.BIZTAV}/Bidding/AddBiddingRemark`,
  getLatestBidPrice: `${API.BIZTAV}/Bidding/GetLatestBidPrice`,
  getBiddingDetails: `${API.MASTERS}/Bidding/GetBidDetails`,
  getBiddingDetailsByStockId: `${API.MASTERS}/Bidding/GetBidDetailsByStockId`,
  getBiddingDataFilters: `${API.BIZTAV}/Bidding/GetBididngDataFilters`,
  getChassisNoSuggestions: `${API.BIZTAV}/Bidding/GetChassisNoSuggestions`,
  updateBiddingStatus: `${API.BIZTAV}/Bidding/UpdateBiddingStatus`,
  addProductLike: `${API.BIZTAV}/StockAction/AddProductLike`,
  AddProductView: `${API.BIZTAV}/StockAction/AddProductView`,

};




export default apiLayout;
