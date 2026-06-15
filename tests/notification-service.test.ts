import { NotificationService } from "../services/notification-service";

describe("NotificationService", () => {
  let service: NotificationService;

  beforeEach(() => {
    service = new NotificationService();
    // Suppress console output during tests
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("email notification", () => {
    it("does not throw when sending email notification", () => {
      expect(() => {
        service.sendNotification("customer-123", "order-456", "email");
      }).not.toThrow();
    });

    it("logs email-related messages", () => {
      service.sendNotification("customer-123", "order-456", "email");

      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining("Sending email")
      );
    });
  });

  describe("sms notification", () => {
    it("does not throw when sending sms notification", () => {
      expect(() => {
        service.sendNotification("customer-789", "order-101", "sms");
      }).not.toThrow();
    });

    it("logs SMS-related messages", () => {
      service.sendNotification("customer-789", "order-101", "sms");

      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining("Sending SMS")
      );
    });
  });
});
