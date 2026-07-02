
        const cards = document.querySelectorAll('.team-card');
        const wrapper = document.querySelector('.objects-wrapper');
        let scrollTimeout;
        
        cards.forEach(card => {
            card.addEventListener('click', function() {
                const currentCenter = document.querySelector('.team-card.center');
                
                if (this === currentCenter) return;
                
                currentCenter.classList.remove('center');
                currentCenter.classList.add('side');
                
                this.classList.remove('side');
                this.classList.add('center');
            });
        });
        
        function findCenterCard() {
            const scrollLeft = wrapper.scrollLeft;
            const scrollWidth = wrapper.scrollWidth;
            const clientWidth = wrapper.clientWidth;
            
            if (scrollLeft < 50) {
                return cards[0]; 
            }
            
            if (scrollLeft + clientWidth >= scrollWidth - 50) {
                return cards[cards.length - 1]; 
            }
            
            const wrapperRect = wrapper.getBoundingClientRect();
            const wrapperCenter = wrapperRect.left + wrapperRect.width / 2;
            
            let closestCard = null;
            let closestDistance = Infinity;
            
            cards.forEach(card => {
                const cardRect = card.getBoundingClientRect();
                const cardCenter = cardRect.left + cardRect.width / 2;
                const distance = Math.abs(wrapperCenter - cardCenter);
                
                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestCard = card;
                }
            });
            
            return closestCard;
        }
        
        function updateCenterCard() {
            const centerCard = findCenterCard();
            const currentCenter = document.querySelector('.team-card.center');
            
            if (centerCard !== currentCenter) {
                currentCenter.classList.remove('center');
                currentCenter.classList.add('side');
                
                centerCard.classList.remove('side');
                centerCard.classList.add('center');
            }
        }
        
        wrapper.addEventListener('scroll', function() {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(updateCenterCard, 150);
        });