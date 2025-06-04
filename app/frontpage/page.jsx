"use client";
import React from 'react';

const FrontPage = () => {
  return (
    <div>
      <style jsx>{`
        body, html {
          margin: 0;
          padding: 0;
          font-family: 'Segoe UI', sans-serif;
        }
        .hero {
          background-image: url('/assets/images/bakgrunnsbilde forside.avif');
          background-size: cover;
          background-position: center;
          height: 100vh;
          position: relative;
          color: white;
        }
        .navbar {
          position: absolute;
          top: 0;
          width: 100%;
          background: rgba(0, 0, 0, 0.85);
          display: flex;
          align-items: center;
          padding: 10px 30px;
          box-sizing: border-box;
        }
        .navbar img.logo {
          height: 40px;
          margin-right: 40px;
        }
        .navbar nav a {
          color: white;
          margin: 0 15px;
          text-decoration: none;
          font-weight: bold;
        }
        .center-logo {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          text-align: center;
        }
        .center-logo img {
          width: 200px;
          max-width: 90%;
        }
        .values {
          position: absolute;
          bottom: 50px;
          width: 100%;
          text-align: center;
          font-size: 18px;
          letter-spacing: 3px;
        }
        .values span {
          margin: 0 20px;
        }
      `}</style>

      <div className="hero">
        <div className="navbar">
          <img src="/assets/images/logo_black.png" alt="Unity logo" className="logo" />
          <nav>
            <a href="#">HJEM</a>
            <a href="#">OM OSS</a>
            <a href="#">VELDEDIGHET</a>
            <a href="#">MEDLEMMER</a>
            <a href="#">INFOVORS</a>
            <a href="#">SØKNAD</a>
          </nav>
        </div>

        <div className="center-logo">
          <img src="/assets/images/SAV.avif" alt="SAV emblem" />
        </div>

        <div className="values">
          <span>SAMHOLD</span>
          <span>AKADEMIA</span>
          <span>VELDEDIGHET</span>
        </div>
      </div>
    </div>
  );
};

export default FrontPage;
