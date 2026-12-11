import React from 'react';
import { ArrowUpRight, Star } from 'lucide-react';

const reviews = [
  {
    name: 'Yuvraj Singh Rathore',
    quote: 'What makes them stand out is their practical approach to digital marketing, with a strong focus on real-world applications rather than just theory.',
  },
  {
    name: 'Pratik Jain',
    quote: 'They provide real business example for better understanding for us',
  },
  {
    name: 'Himani Singh',
    quote: "I have completed my journey of learning and now I am helping my brother in creating content that helps him to sell his handmade crafts and it's actually worth it.",
  },
];

const googleReviewsUrl = 'https://www.google.com/maps/search/?api=1&query=Vande+Digital+Academy+Jodhpur';

export default function ReviewsSection() {
  return (
    <section className="reviews-section" aria-labelledby="reviews-heading">
      <div className="container">
        <div className="reviews-heading">
          <div>
            <div className="eyebrow">STUDENT REVIEWS</div>
            <h2 id="reviews-heading">What students say.</h2>
          </div>
          <p>Selected 5-star reviews on Google.</p>
        </div>
        <div className="reviews-grid">
          {reviews.map(({ name, quote }) => (
            <article className="review-card" key={name}>
              <div className="review-stars" role="img" aria-label="5 out of 5 stars">
                {Array.from({ length: 5 }, (_, index) => <Star key={index} size={16} fill="currentColor" aria-hidden="true" />)}
              </div>
              <blockquote>{quote}</blockquote>
              <footer>
                <b>{name}</b>
                <span>Google review</span>
              </footer>
            </article>
          ))}
        </div>
        <a className="reviews-link" href={googleReviewsUrl} target="_blank" rel="noopener noreferrer">
          Read all reviews on Google <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
