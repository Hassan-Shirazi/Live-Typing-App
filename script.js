  // DOM Elements
        const textInput = document.getElementById('text-input');
        const liveDisplay = document.getElementById('live-display');
        const wpmValue = document.getElementById('wpm-value');
        const charCount = document.getElementById('char-count');
        const resetBtn = document.getElementById('reset-btn');
        const copyBtn = document.getElementById('copy-btn');
        const downloadBtn = document.getElementById('download-btn');
        const themeToggle = document.getElementById('theme-toggle');
        const inputLineNumbers = document.getElementById('input-line-numbers');
        const displayLineNumbers = document.getElementById('display-line-numbers');
        const toast = document.getElementById('toast');
        const body = document.body;

        // Typing state variables
        let startTime = null;
        let wordCount = 0;
        let lastCharCount = 0;
        let animationFrameId = null;
        let lastText = '';
        let isDarkMode = true;

        // Initialize the app
        function init() {
            // Set up event listeners
            textInput.addEventListener('input', handleInput);
            resetBtn.addEventListener('click', resetApp);
            copyBtn.addEventListener('click', copyText);
            downloadBtn.addEventListener('click', downloadPDF);
            themeToggle.addEventListener('click', toggleTheme);
            
            // Focus on the text input
            textInput.focus();
            
            // Start the WPM calculation loop
            updateWPM();
        }

        // Handle text input
        function handleInput(e) {
            const text = e.target.value;
            
            // Set start time on first character
            if (text.length === 1 && !startTime) {
                startTime = new Date();
            }
            
            // Update character count
            updateCharCount(text.length);
            
            // Update line numbers
            updateLineNumbers(text);
            
            // Update the live display with animation
            updateLiveDisplay(text);
            
            // Store current text for comparison
            lastText = text;
        }

        // Update line numbers based on text content
        function updateLineNumbers(text) {
            const lineCount = Math.max(1, text.split('\n').length);
            
            // Generate line numbers HTML
            let lineNumbersHTML = '';
            for (let i = 1; i <= lineCount; i++) {
                lineNumbersHTML += `${i}<br>`;
            }
            
            // Update both input and display line numbers
            inputLineNumbers.innerHTML = lineNumbersHTML;
            displayLineNumbers.innerHTML = lineNumbersHTML;
        }

        // Update the live display with character animations
        function updateLiveDisplay(text) {
            // Clear the display
            liveDisplay.innerHTML = '';
            
            // Add each character with animation
            for (let i = 0; i < text.length; i++) {
                const charSpan = document.createElement('span');
                charSpan.textContent = text[i];
                charSpan.className = 'char';
                
                // Only animate new characters for better performance
                if (i >= lastText.length || text[i] !== lastText[i]) {
                    charSpan.style.animationDelay = '0s';
                }
                
                liveDisplay.appendChild(charSpan);
            }
            
            // Add blinking cursor at the end
            const cursor = document.createElement('span');
            cursor.className = 'cursor';
            liveDisplay.appendChild(cursor);
            
            // Scroll to bottom to follow typing
            liveDisplay.scrollTop = liveDisplay.scrollHeight;
        }

        // Update character count
        function updateCharCount(count) {
            charCount.textContent = count;
            lastCharCount = count;
        }

        // Calculate and update WPM
        function updateWPM() {
            if (startTime) {
                const currentTime = new Date();
                const elapsedMinutes = (currentTime - startTime) / 60000; // Convert to minutes
                
                // Calculate WPM (assuming 5 characters per word)
                const wpm = Math.round((lastCharCount / 5) / elapsedMinutes);
                wpmValue.textContent = isFinite(wpm) ? wpm : 0;
            }
            
            // Continue the animation loop
            animationFrameId = requestAnimationFrame(updateWPM);
        }

        // Copy text to clipboard
        function copyText() {
            const text = textInput.value;
            if (text.length === 0) {
                showToast('No text to copy!', 'red');
                return;
            }
            
            navigator.clipboard.writeText(text)
                .then(() => {
                    showToast('Text copied to clipboard!', 'green');
                })
                .catch(err => {
                    console.error('Failed to copy text: ', err);
                    showToast('Failed to copy text!', 'red');
                });
        }

        // Download text as PDF
        function downloadPDF() {
            const text = textInput.value;
            if (text.length === 0) {
                showToast('No text to download!', 'red');
                return;
            }
            
            // Create a new PDF document
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            
            // Set document properties
            doc.setProperties({
                title: 'Live Typing Document',
                subject: 'Text typed in Live Typing App',
                creator: 'Live Typing App'
            });
            
            // Set font and add text
            doc.setFont('courier');
            doc.setFontSize(12);
            
            // Split text into lines that fit the page
            const pageWidth = doc.internal.pageSize.getWidth();
            const margin = 20;
            const maxWidth = pageWidth - (margin * 2);
            
            const lines = doc.splitTextToSize(text, maxWidth);
            
            // Add text to PDF
            doc.text(lines, margin, margin);
            
            // Save the PDF
            doc.save('live-typing-document.pdf');
            showToast('PDF downloaded successfully!', 'green');
        }

        // Toggle between light and dark mode
        function toggleTheme() {
            isDarkMode = !isDarkMode;
            if (isDarkMode) {
                body.classList.remove('light-mode');
                themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
            } else {
                body.classList.add('light-mode');
                themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
            }
        }

        // Show toast notification
        function showToast(message, color) {
            toast.textContent = message;
            toast.style.backgroundColor = color === 'green' ? 'var(--green)' : 'var(--red)';
            toast.classList.add('show');
            
            setTimeout(() => {
                toast.classList.remove('show');
            }, 3000);
        }

        // Reset the application
        function resetApp() {
            // Clear input and display
            textInput.value = '';
            liveDisplay.innerHTML = '<span class="cursor"></span>';
            
            // Reset line numbers
            updateLineNumbers('');
            
            // Reset counters and state
            startTime = null;
            wordCount = 0;
            lastCharCount = 0;
            lastText = '';
            wpmValue.textContent = '0';
            charCount.textContent = '0';
            
            // Focus back on input
            textInput.focus();
            
            showToast('App reset successfully!', 'green');
        }

        // Initialize the app when DOM is loaded
        document.addEventListener('DOMContentLoaded', init);