import React, { useEffect, useState } from "react";
import "./Section2.css";
import "../home.css";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
const Section2 = ({ newProducts }) => {
	const { apiurl } = useSelector((state) => state.auth);

	return (
		<div className="home-section total-section2">
			<div className="home-wrap section2-container">
				<h2>New arrivals</h2>

				<div className="cards-container">
					<div className="card">
						<Link className="photo-tile" to="/fabrics">
							<img
								src={`${apiurl}${newProducts?.fabric?.data?.product_colors?.[0]?.images?.[0]?.image}`}
								alt="Fabrics"
								className="cardimg"
								width="300"
								height="400"
								// PRIORITIZE the first cards for Speed Index
								fetchpriority="high"
							/>
							<span className="photo-label">Fabrics</span>
						</Link>
					</div>
					<div className="card">
						<Link className="photo-tile" to="/sarees">
							<img
								src={`${apiurl}${newProducts?.dress?.data?.product_colors?.[0]?.images?.[0]?.image}`}
								alt="Sarees"
								className="cardimg"
								width="300"
								height="400"
								// PRIORITIZE the first cards for Speed Index
								fetchpriority="high"
							/>
							<span className="photo-label">Sarees</span>
						</Link>
					</div>
					<div className="card">
						<Link className="photo-tile" to="/CNDUCollections">
							<img
								src={`${apiurl}${newProducts?.special_collection?.data?.product_colors?.[0]?.images?.[0]?.image}`}
								alt="CNDU Collections"
								className="cardimg"
								width="300"
								height="400"
								loading="lazy"
							/>
							<span className="photo-label">CNDU Signature Collections</span>
						</Link>
					</div>
				</div>
			</div>
		</div>
	);
};

export default Section2;
