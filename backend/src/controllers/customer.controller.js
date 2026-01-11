import { CustomerService } from "../services/customer.service.js";

export const CustomerController = {
  register: async (req, res) => {
    try {
      const result = await CustomerService.register(req.body);
      res.status(201).json(result);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  login: async (req, res) => {
    try {
      const result = await CustomerService.login(req.body);
      res.status(200).json(result);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  getProfile: async (req, res) => {
    try {
      const customer = await CustomerService.getProfile(req.customer.id);
      res.status(200).json(customer);
    } catch (err) {
      res.status(404).json({ error: err.message });
    }
  },

  updateProfile: async (req, res) => {
    try {
      const customer = await CustomerService.updateProfile(
        req.customer.id,
        req.body
      );
      res.status(200).json(customer);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },
};
