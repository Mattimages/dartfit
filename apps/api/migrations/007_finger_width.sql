-- How wide the fingers are (index, middle and ring finger brought to one number), read by the scan since
-- engine 3.8. In whole millimetres, like the other sizes; empty when the scan couldn't see them.
ALTER TABLE hand_samples ADD COLUMN IF NOT EXISTS finger_width_mm smallint;
