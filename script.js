// Grab our DOM elements
const priceDisplay = document.getElementById('currencyDisplay');
const refreshBtn = document.getElementById('updateValues');

// Our crypto list
const cryptos = [
  { name: "Bitcoin", code: "bitcoin" },
  { name: "Ethereum", code: "ethereum" }
];

// Fetch prices from CoinGecko
async function getPrices() {
  const ids = cryptos.map(c => c.code).join(',');
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`;

  try {
    const res = await fetch(url);
    
    // Check if response is ok
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    const data = await res.json();
    return data;
  } catch (err) {
    console.log('Fetch failed:', err);
    throw err; // re-throw so we can handle in calling function
  }
}

// Update the UI with current prices
async function updatePrices() {
  priceDisplay.textContent = 'Loading prices...';

  try {
    const prices = await getPrices();
    priceDisplay.innerHTML = ''; // clear loading message

    const now = new Date();
    const timeStr = now.toLocaleTimeString();

    // Loop through our cryptos and create cards
    cryptos.forEach(crypto => {
      const priceData = prices[crypto.code];
      
      // Skip if no price data
      if (!priceData || priceData.usd === undefined) {
        console.warn(`No price data for ${crypto.name}`);
        return;
      }

      // Format the price nicely
      const formattedPrice = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(priceData.usd);

      // Create the card element
      const card = document.createElement('div');
      card.className = 'currency-card';
      
      card.innerHTML = `
        <div class="currency-name">${crypto.name}</div>
        <div class="currency-value">${formattedPrice}</div>
        <div class="last-updated">Updated: ${timeStr}</div>
      `;

      priceDisplay.appendChild(card);
    });

    // Show message if no cards were added
    if (priceDisplay.children.length === 0) {
      priceDisplay.textContent = 'No price data available right now.';
    }

  } catch (error) {
    console.error('Error updating prices:', error);
    priceDisplay.innerHTML = `
      <div class="error-box">
        <strong>Oops!</strong> Couldn't load prices. 
        <br><small>Try again in a moment.</small>
      </div>
    `;
  }
}

// Event listeners
refreshBtn.addEventListener('click', function() {
  updatePrices();
});

// Load prices when page loads
document.addEventListener('DOMContentLoaded', function() {
  updatePrices();
});

// Quick and dirty auto-refresh every 60 seconds
setInterval(() => {
  if (!priceDisplay.textContent.includes('Loading')) {
    updatePrices();
  }
}, 60000);