INSERT INTO categories (id, name, slug) VALUES
  ('cat-digital', 'Digital', 'digital'),
  ('cat-creator-kit', 'Creator Kit', 'creator-kit'),
  ('cat-automation', 'Automation', 'automation'),
  ('cat-ai-playbook', 'AI Playbook', 'ai-playbook')
ON DUPLICATE KEY UPDATE name = VALUES(name), slug = VALUES(slug);

INSERT INTO products (id, slug, name, eyebrow, price, original_price, type, status, accent, mark, checkout_url, lynk_block_id, sort_order) VALUES
  ('wrdzkm1g8415', 'yt-shorts-automations', 'YT Shorts Automations', 'AUTOMATION', 35000, 150000, 'Digital', 'PUBLISHED', 'sky', 'YT\nSHORTS', 'https://lynk.id/velora_/wrdzkm1g8415/checkout', 'wrdzkm1g8415', 1),
  ('enoe5y4x1d37', 'video-affiliate-generator', 'Video Affiliate Generator', 'CREATOR KIT', 30000, 147000, 'Digital', 'PUBLISHED', 'lime', 'VIDEO\nAFFILIATE', 'https://lynk.id/velora_/enoe5y4x1d37/checkout', 'enoe5y4x1d37', 2),
  ('3yvzledq0mgv', 'website-tanpa-coding', 'Website Tanpa Coding', 'AI PLAYBOOK', 45000, 250000, 'Digital', 'PUBLISHED', 'peach', 'NO-CODE\nWEB', 'https://lynk.id/velora_/3yvzledq0mgv/checkout', '3yvzledq0mgv', 3),
  ('qzlgr8gg5p48', 'image-video-generator', 'Image & Video Generator', 'CREATOR KIT', 30000, 130000, 'Digital', 'PUBLISHED', 'violet', 'IMAGE +\nVIDEO', 'https://lynk.id/velora_/qzlgr8gg5p48/checkout', 'qzlgr8gg5p48', 4),
  ('ejmqpyymr7ow', 'konten-youtube-automations', 'Konten Youtube Automations', 'AUTOMATION', 50000, 250000, 'Digital', 'PUBLISHED', 'yellow', 'YT\nCONTENT', 'https://lynk.id/velora_/ejmqpyymr7ow/checkout', 'ejmqpyymr7ow', 5),
  ('q9ddwd140yxo', 'tiktok-ugc-generator', 'Tiktok UGC Generator', 'CREATOR KIT', 29000, 99000, 'Digital', 'PUBLISHED', 'coral', 'TIKTOK\nUGC', 'https://lynk.id/velora_/q9ddwd140yxo/checkout', 'q9ddwd140yxo', 6)
ON DUPLICATE KEY UPDATE name = VALUES(name), price = VALUES(price), original_price = VALUES(original_price), status = VALUES(status), checkout_url = VALUES(checkout_url);

INSERT INTO product_categories (product_id, category_id)
SELECT p.id, c.id FROM products p CROSS JOIN categories c
WHERE (p.eyebrow = 'AUTOMATION' AND c.slug = 'automation')
   OR (p.eyebrow = 'AI PLAYBOOK' AND c.slug = 'ai-playbook')
   OR (p.eyebrow = 'CREATOR KIT' AND c.slug = 'creator-kit')
ON DUPLICATE KEY UPDATE product_id = product_id;
