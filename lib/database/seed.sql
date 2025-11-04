-- Seed personas
INSERT INTO personas (name, role, tone, openness, conscientiousness, extraversion, agreeableness, neuroticism) VALUES
('Sarah Chen', 'Customer Support Specialist', 'Professional and empathetic', 75, 85, 60, 90, 30),
('Michael Rodriguez', 'Technical Support Agent', 'Direct and solution-focused', 65, 90, 70, 75, 25),
('Emily Johnson', 'Billing Representative', 'Friendly and reassuring', 70, 80, 75, 85, 35),
('David Kim', 'Account Manager', 'Consultative and patient', 80, 75, 65, 80, 40),
('Jessica Martinez', 'Service Coordinator', 'Energetic and helpful', 85, 70, 90, 88, 20),
('Robert Thompson', 'Compliance Officer', 'Formal and precise', 60, 95, 50, 70, 45),
('Amanda White', 'Retention Specialist', 'Persuasive and understanding', 75, 80, 80, 85, 30),
('James Wilson', 'Escalation Manager', 'Calm and authoritative', 70, 90, 55, 75, 35);

-- Seed scenarios
INSERT INTO scenarios (call_id, service, subject, notes) VALUES
('428391', 'Billing', 'Refund request', 'Customer requesting refund for duplicate charge. Transaction ID: TXN-12345. Amount: $99.99. Date: Last month.'),
('562847', 'Technical Support', 'Account access issue', 'User unable to log in. Account locked after multiple failed attempts. Last successful login: 2 weeks ago.'),
('739264', 'Billing', 'Payment method update', 'Customer wants to change payment method from credit card to bank transfer. Current card expires next month.'),
('185639', 'Account Management', 'Feature inquiry', 'Customer asking about premium features. Currently on free tier. Interested in upgrade options.'),
('647281', 'Technical Support', 'Password reset', 'User forgot password. Security questions answered correctly. Email verification pending.'),
('392516', 'Billing', 'Invoice dispute', 'Customer disputing invoice #INV-78901. Claims service was not provided. Requires documentation review.'),
('824975', 'Service Coordination', 'Schedule change request', 'Customer needs to reschedule appointment. Original date: Next week. Preferred new date: Week after.'),
('516827', 'Compliance', 'Data privacy inquiry', 'Customer requesting information about data handling practices. GDPR compliance question.'),
('293741', 'Billing', 'Subscription cancellation', 'Customer wants to cancel subscription. Subscription ends next month. Reason: Not using service.'),
('681354', 'Technical Support', 'Feature not working', 'User reports feature malfunctioning. Error message: "Connection timeout". Browser: Chrome. OS: Windows.');

