import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { LoaderOverlay } from '../../Loader/Loader';
import { stepNames, stepOf, newestFirst } from './trackSteps';
import '../orders/order.css';
import './TrackOrder.css';

// courier times are shown as sent, in UTC, so date and time always agree
const formatWhen = (value) => {
    if (!value || !Date.parse(value)) return '';
    const date = new Date(value);
    const day = date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
    const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
    return `${day}, ${time}`;
};

const TrackOrder = () => {
    const { orderId } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const { apiurl } = useSelector((state) => state.auth);

    useEffect(() => {
        setLoading(true);
        setData(null);
        fetch(`${apiurl}/trackorder/?order_id=${orderId}`)
            .then((response) => (response.ok ? response.json() : Promise.reject(new Error('Order not found'))))
            .then((result) => setData(result.data))
            .catch((error) => console.error('Error fetching data:', error))
            .finally(() => setLoading(false));
    }, [apiurl, orderId]);

    const events = newestFirst(data?.trackingDetails);
    const latest = events[0];
    const status = latest?.scanStatus || data?.orderStatus;
    const step = stepOf(status);

    return (
        <>
            {loading && <LoaderOverlay />}
            <main className="ord trk">
                <Link className="ord-back" to="/">Back to home</Link>

                {!loading && !data && (
                    <section className="ord-card">
                        <h2>Order not found</h2>
                        <p>Please enter a correct tracking ID.</p>
                    </section>
                )}

                {data && (
                    <>
                        <header className="ord-hero">
                            <p>Order #{data.orderNumber || 'N/A'}</p>
                            <h1>{status || 'No tracking updates yet'}</h1>
                            {latest && (
                                <p>
                                    Last update: {[latest.scanLocation, formatWhen(latest.scanDateTime)].filter(Boolean).join(', ')}
                                </p>
                            )}
                            {step >= 0 && (
                                <ol className="trk-steps" aria-label={`Shipment progress: ${stepNames[step]}`}>
                                    {stepNames.map((name, index) => (
                                        <li key={name} className={index <= step ? 'done' : ''}>
                                            <span aria-hidden="true">{index < step || step === 3 ? '✓' : index + 1}</span>
                                            {name}
                                        </li>
                                    ))}
                                </ol>
                            )}
                        </header>

                        {events.length > 0 && (
                            <section className="ord-card">
                                <h2>Shipment history</h2>
                                <ol className="trk-history">
                                    {events.map((event, index) => (
                                        <li key={index}>
                                            <h3>{event.scanStatus}</h3>
                                            <p>{event.scanLocation}</p>
                                            <p>{formatWhen(event.scanDateTime)}</p>
                                        </li>
                                    ))}
                                </ol>
                            </section>
                        )}

                        <section className="ord-card">
                            <dl className="trk-facts">
                                <div><dt>Tracking ID</dt><dd>{data.trackingNumber || 'N/A'}</dd></div>
                                <div><dt>Order number</dt><dd>{data.orderNumber || 'N/A'}</dd></div>
                                <div><dt>Carrier</dt><dd>{data.carrierName || 'N/A'}</dd></div>
                            </dl>
                            <div className="ord-address">
                                <h2>Delivery address</h2>
                                <p>{data.buyerName || 'N/A'}</p>
                                <p>{data.buyerAddressLine1}</p>
                                <p>{[data.buyerAddressLine2, data.buyerPhoneNum].filter(Boolean).join(', ')}</p>
                            </div>
                        </section>
                    </>
                )}
            </main>
        </>
    );
};

export default TrackOrder;
