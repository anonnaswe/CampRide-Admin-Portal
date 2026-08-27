import { AuthService } from './AuthService';
import { ComplaintService, ComplaintStatus, NewComplaint } from './ComplaintService';
import { DashboardService } from './DashboardService';
import { DriverService, KycStatus } from './DriverService';
import { NewRide, RideStatus, RideService } from './RideService';

/** Facade: UI components use one simple API instead of raw Supabase queries. */
export class CampRideAdminFacade {
  constructor(
    private auth?: AuthService,
    private rides?: RideService,
    private drivers?: DriverService,
    private complaints?: ComplaintService,
    private dashboard?: DashboardService,
  ) {}

  private get authService() { return (this.auth ??= new AuthService()); }
  private get rideService() { return (this.rides ??= new RideService()); }
  private get driverService() { return (this.drivers ??= new DriverService()); }
  private get complaintService() { return (this.complaints ??= new ComplaintService()); }
  private get dashboardService() { return (this.dashboard ??= new DashboardService()); }

  signInAdmin(email: string, password: string) { return this.authService.signInAdmin(email, password); }
  signOut() { return this.authService.signOut(); }
  getCurrentAdminProfile() { return this.authService.getCurrentAdminProfile(); }
  updateProfileName(name: string) { return this.authService.updateProfileName(name); }
  updatePassword(password: string) { return this.authService.updatePassword(password); }
  getDashboardStats() { return this.dashboardService.getStats(); }
  async getRidesAndProfiles() { return Promise.all([this.rideService.getAllRides(), this.rideService.getRideProfiles()]); }
  createRide(ride: NewRide) { return this.rideService.createRide(ride); }
  updateRideStatus(id: number, status: RideStatus) { return this.rideService.updateStatus(id, status); }
  getDriverKyc(status: KycStatus | 'all') { return this.driverService.getKycRequests(status); }
  reviewDriverKyc(id: number, status: 'approved' | 'rejected') { return this.driverService.reviewKyc(id, status); }
  async getComplaintsAndProfiles() { return Promise.all([this.complaintService.getAllComplaints(), this.complaintService.getEligibleProfiles()]); }
  createComplaint(complaint: NewComplaint) { return this.complaintService.createComplaint(complaint); }
  updateComplaintStatus(id: number, status: ComplaintStatus) { return this.complaintService.updateStatus(id, status); }
}

// Lazy internally: importing this module does not create a Supabase connection.
export const campRideFacade = new CampRideAdminFacade();
