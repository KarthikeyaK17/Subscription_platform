insert into public.charities (id, name, slug, description, website_url, logo_url, country_code, category)
values
  ('10000000-0000-0000-0000-000000000001', 'First Tee Futures', 'first-tee-futures', 'Funds access to youth golf and mentoring.', 'https://example.org/first-tee-futures', 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=400&q=80', 'US', 'Youth Sports'),
  ('10000000-0000-0000-0000-000000000002', 'Clean Water Commons', 'clean-water-commons', 'Builds water and sanitation projects in underserved regions.', 'https://example.org/clean-water-commons', 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=400&q=80', 'GB', 'Water Access'),
  ('10000000-0000-0000-0000-000000000003', 'Open Fairways Health Fund', 'open-fairways-health-fund', 'Improves access to preventative healthcare for remote families.', 'https://example.org/open-fairways-health-fund', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=400&q=80', 'AU', 'Healthcare');

insert into public.subscription_plans (id, code, name, billing_interval, currency, unit_amount, stripe_price_id, country_code)
values
  ('20000000-0000-0000-0000-000000000001', 'monthly-usd', 'Monthly Impact', 'month', 'USD', 1900, 'price_monthly_usd', 'US'),
  ('20000000-0000-0000-0000-000000000002', 'yearly-usd', 'Yearly Impact', 'year', 'USD', 19900, 'price_yearly_usd', 'US');
