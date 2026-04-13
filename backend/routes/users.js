var express = require('express');
var router = express.Router();
var db = require('../firebase');

/* GET users listing. */
router.get('/', function(req, res, next) {
  res.send('respond with a resource');
});

/* GET user allergies from Firestore */
router.get('/:userId/allergies', async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const userData = userDoc.data();
    const allergies = userData.allergies || [];

    res.json({ allergies });
  } catch (error) {
    console.error('Error fetching user allergies:', error);
    res.status(500).json({ error: 'Failed to fetch allergies' });
  }
});

/* POST set user allergies in Firestore */
router.post('/:userId/allergies', async (req, res) => {
  try {
    const { userId } = req.params;
    const { allergies } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    if (!Array.isArray(allergies)) {
      return res.status(400).json({ error: 'Allergies must be provided as an array' });
    }

    const userRef = db.collection('users').doc(userId);

    await userRef.set(
      { allergies: allergies },
      { merge: true }
    );

    res.json({ message: 'Allergies updated successfully', allergies });
  } catch (error) {
    console.error('Error setting user allergies:', error);
    res.status(500).json({ error: 'Failed to update allergies' });
  }
});

/* DELETE remove a single allergy from Firestore
   Body: { allergy: "peanuts" }
*/
router.delete('/:userId/allergies', async (req, res) => {
  try {
    const { userId } = req.params;
    const { allergy } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    if (!allergy || typeof allergy !== 'string') {
      return res.status(400).json({ error: 'Allergy is required' });
    }

    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const existing = userDoc.data().allergies || [];
    const trimmed = allergy.trim().toLowerCase();

    const updated = existing.filter(
      item => String(item).toLowerCase() !== trimmed
    );

    await userRef.set({ allergies: updated }, { merge: true });

    res.json({ message: 'Allergy removed', allergies: updated });
  } catch (error) {
    console.error('Error deleting allergy:', error);
    res.status(500).json({ error: 'Failed to delete allergy' });
  }
});

module.exports = router;
