import {React,useState} from "react";
import { Link, NavLink } from "react-router-dom";
import "./Footer.css";
import Flowerlog from "./images/FooterFlower.png";
import cnduLogo from "./images/logo.png";
import { Youtube, Instagram, Facebook } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Footer = () => {
	const navigate = useNavigate();
	const [orderVal, setOrderVal] = useState()
	const TrackOrder=(id)=>{
		if(!id){
			alert("Please enter a track id")
		}
		else{
			navigate(`/trackOrder/${id}`)
		}
	}
	return (
		<div className="footer_back">
			<div className="footer-container">
				<div className="row1">
					<div className="col1">
						<img src={cnduLogo} className="logo-image" alt="CNDU Logo" />
						<p>
							Step into a world of luxury with CNDU Fabrics. Our upcoming
							website offers an exclusive collection of women's apparel designed
							to inspire and empower.
						</p>
					</div>
					<div className="col2">
						<div className="logo-text-container">
							<img src={Flowerlog} alt="Logo" className="footerimg" />
							<span className="text">
								<NavLink to="fabrics">Fabrics</NavLink>
							</span>
						</div>
						<div className="logo-text-container">
							<img src={Flowerlog} alt="Logo" className="footerimg" />
							<span className="text">
								<NavLink to="CNDUCollections">CNDU Collections</NavLink>
							</span>
						</div>
						<div className="logo-text-container">
							<img src={Flowerlog} alt="Logo" className="footerimg" />
							<span className="text">
								<NavLink to="sarees">Sarees</NavLink>
							</span>
						</div>
						<div className="logo-text-container">
							<img src={Flowerlog} alt="Logo" className="footerimg" />
							<span className="text">
								<NavLink to="combinations">Combinations</NavLink>
							</span>
						</div>
						<div className="logo-text-container">
							<img src={Flowerlog} alt="Logo" className="footerimg" />
							<span className="text">
								<NavLink to="about">About us</NavLink>
							</span>
						</div>
						<div className="logo-text-container">
							<img src={Flowerlog} alt="Logo" className="footerimg" />
							<span className="text">
								<NavLink to="contact">Contact us</NavLink>
							</span>
						</div>
					</div>
					<div className="col3">
						{/* <div className="logo-text-container">
							<img src={Flowerlog} alt="Logo" className="footerimg" />
							<span className="text">
								<Link to="cancellationpolicy">Cancellation Policy</Link>
							</span>
						</div> */}
						<div className="logo-text-container">
							<img src={Flowerlog} alt="Logo" className="footerimg" />
							<span className="text">
								<NavLink to="returnpolicy">Return Policy</NavLink>
							</span>
						</div>
						<div className="logo-text-container">
							<img src={Flowerlog} alt="Logo" className="footerimg" />
							<span className="text">
								<NavLink to="refundpolicy">Refund Policy</NavLink>
							</span>
						</div>
						<div className="logo-text-container">
							<img src={Flowerlog} alt="Logo" className="footerimg" />
							<span className="text">
								<NavLink to="/terms-and-conditions">Terms & Conditions</NavLink>
							</span>
						</div>
						<div className="logo-text-container">
							<img src={Flowerlog} alt="Logo" className="footerimg" />
							<span className="text">
								<NavLink to="/privacypolicy">Privacy Policy</NavLink>
							</span>
						</div>
					</div>

					<div className="col4">
						<div className="logo-text-container">
							<img src={Flowerlog} alt="Logo" className="footerimg" />
							<span className="text">
								<Link to="">9347518570</Link>
							</span>
						</div>
						<div className="logo-text-container">
							<img src={Flowerlog} alt="Logo" className="footerimg" />
							<span className="text">
								<Link to="">cndufabrics@gmail.com</Link>
							</span>
						</div>
						<div className="logo-text-container">
							<img src={Flowerlog} alt="Logo" className="footerimg" />
							<span className="text">
								<Link to="">CNDU Fabrics</Link>
							</span>
						</div>
						<div className="footer-social-icons">
							<Link to="https://youtube.com/@cndufabrics.?si=fAZoP4O5F9mxKpCw" className="youtube" aria-label="CNDU Fabrics on YouTube">
								<Youtube size={20} aria-hidden="true" />
							</Link>
							<Link to="" className="instagram" aria-label="CNDU Fabrics on Instagram">
								<Instagram size={20} aria-hidden="true" />
							</Link>
							<Link to="" className="facebook" aria-label="CNDU Fabrics on Facebook">
								<Facebook size={20} aria-hidden="true" />
							</Link>
						</div>
					</div>
				</div>
				<div className="row2">
					<div className="col1">
						<form
							className="inputbut-container"
							onSubmit={(e)=>{
								e.preventDefault();
								TrackOrder(orderVal)
							}}>
							<input
								type="text"
								aria-label="Shipment ID"
								placeholder="Enter your shipment ID"
								onChange={(e)=>{
									setOrderVal(e.target.value)
								}}
							/>
							<button type="submit">Track order</button>
						</form>
					</div>
				</div>
				<div className="row3">
					Copyright @2024 CNDU Fabrics - All right reserved | Design and
					Developed by{" "}
					<a
						target="_blank"
						rel="noreferrer"
						href="https://www.gadigitalsolutions.com">
						<span>GA Digital Solutions</span>
					</a>
				</div>
			</div>
		</div>
	);
};

export default Footer;
