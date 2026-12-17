"use client"

import React, { useEffect, useState } from 'react';
import { useRouter } from "next/navigation";
import Link from 'next/link'
import Footer from '../components/footer/Footer';
import { apiUrl } from '../../config/api';
import Header from '../components/header/Header';
import Image from 'next/image';
import NoImg from '../../../public/images/no-img.png';
import profileImg from "../../../public/images/pro-img.png";
import TimeAgo from 'javascript-time-ago';
import en from 'javascript-time-ago/locale/en.json';
import axios from 'axios';
import callAPI from '../Common_Method/api';
import { FaEye, FaEyeSlash } from "react-icons/fa";


const UserProfile = () => {
    TimeAgo.setDefaultLocale(en.locale);
    TimeAgo.addLocale(en);

    const router = useRouter();
    const [isEditing, setIsEditing] = useState(false);
    const [posts, Setposts] = useState([{}]);
    const [showModal, setShowModal] = useState(false);
    const [myProfile, setMyProfile] = useState('');
    const usertoken = typeof window !== "undefined" ? sessionStorage.getItem("token") : null;
    const userid = typeof window !== "undefined" ? sessionStorage.getItem("userid") : null;
    const [users, setUsers] = useState([]);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false)

    const [active, setActive] = useState();
    const [isActive, setIsActive] = useState("");
    const [deleteId, setDeleteId] = useState(null);

    const confirmDelete = (id) => {
        setDeleteId(id);
        setShowModal(true);
    };


    const [profile, setProfile] = useState({
        name: "",
        email: "",
        password: "",
        phone: "",
        streetaddress: "",
        image: "",
    });

    useEffect(() => {
        if (!usertoken) {
            router.push("/login");
        } else {
            fetchUserProfile();
            getpost();
            getMyProfile();
        }
    }, [usertoken]);

    const handleEditClick = () => {
        setIsEditing(true);
    };


    const handleUpdateClick = async () => {
        setIsEditing(false);

        if (!profile.phone || !/^[2-9]\d{2}[2-9]\d{6}$/.test(profile.phone)) {
            alert("Enter a valid Canadian 10-digit phone number");
            return; // Stop API call
        }

        try {
            const response = await callAPI.post(`/users/updateprofile/${userid}`, {
                name: profile.name,
                email: profile.email,
                phone: profile.phone,
                streetaddress: profile.streetaddress,
                image: profile.image, // Updated URL from upload
                password: profile.password
            });

            if (response?.status == 200) {
                alert("Profile updated successfully!");
                fetchUserProfile(); // Reload updated profile
            } else {
                alert("Failed to update profile.");
            }
        } catch (error) {
            console.error("Error updating profile:", error);
        }
    };


    const handleChange = (e) => {
        const { name, value } = e.target;
        setProfile((prev) => ({ ...prev, [name]: value }));
    };

    const handleImageChange = async (e) => {
        setLoading(true)
        const formData = new FormData();
        formData.append("image", e.target.files[0]);
        var requestOptions = { headers: { "Content-Type": "multipart/form-data", }, };
        try {
            const fetchdata = await axios.post(apiUrl("/upload"), formData, requestOptions);

            const response = fetchdata;
            if (response?.status === 200) {
                // Set the uploaded image URL in profile
                setProfile((prev) => ({
                    ...prev,
                    image: fetchdata?.data?.data?.url, // set image URL
                }));
                setLoading(false)
            }
        } catch (error) {
            console.error("Image upload failed:", error);
        }
    };


    const fetchUserProfile = async () => {
        try {
            const response = await callAPI.get(`/users/${userid}`);
            if (response?.data) {
                setUsers(response?.data);
                setProfile({
                    name: response.data.name,
                    email: response.data.email,
                    phone: response.data.phone,
                    streetaddress: response.data.streetaddress,
                    image: response.data.image,
                });
            }
        } catch (error) {
            console.error("Error fetching user data", error);
        }
    };


    const getpost = async () => {
        try {
            const response = await callAPI.get(`/postad/getfavpostbyuserid/${userid}`);

            if (response?.status == 200) {
                Setposts(response.data)
            } else {
                console.warn("No data received from API");
                Setposts([]);
            }
        } catch (error) {
            console.error("Error fetching user data:", error);
        }
    }

    const getMyProfile = async () => {
        try {
            const response = await callAPI.get(`/postad/getpostadby_user_id/${userid}`);
            if (response?.data?.data) {
                setMyProfile(Array.isArray(response.data.data) ? response.data.data : []);
            } else {
                console.warn("No data received from API");
                setMyProfile([]);
            }
        } catch (error) {
            console.error("Error fetching user data:", error);
            setMyProfile([]); // Set empty array to prevent rendering errors
        }
    };


    //add to favourite code 

    const favouriteClick = async (favouriteToPostid) => {
        try {
            setIsActive(favouriteToPostid);
            var favouriteByuserid = sessionStorage.getItem("userid");
            if (!favouriteByuserid) {
                alert("Please Login");
                return;
            }
            const response = await callAPI.post(`/postad/favouritesubmit`, { favouriteToPostid, favouriteByuserid });

            if (response.status == 200) {
                getpost();
            } else {
                alert("something wrong");
            }
        } catch (error) {
            console.error("Error fetching post details", error);
        }
    }

    //add to favourite code

    const handleDelete = async () => {

        try {
            const response = await fetch(apiUrl(`/postad/deletepostadby_single_id/${deleteId}`),
                {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                    }
                }
            );

            if (response.ok) {
                const data = await response.json();
                console.log("Post deleted:", data);
                getMyProfile();
                setShowModal(false);
            }
        } catch (error) {
            console.error("Error deleting post:", error);
        }
    };

    const handleRepost = async (postId) => {
        if (!userid) return alert("Please login again.");
        if (!window.confirm("Repost this ad for $19.99?")) return;
        const idempotencyKey = window.crypto?.randomUUID?.() || `${postId}-${Date.now()}`;
        const response = await callAPI.post("/postad/repostpostad", { postId }, {
            headers: { "Idempotency-Key": idempotencyKey },
        });
        if (response?.status === 201) {
            alert("Ad reposted successfully.");
            getMyProfile();
        } else {
            alert(response?.message || response?.data?.error || "Unable to repost this ad.");
        }
    };


    return (
        <>
            <div className="container-fluid p-0">
                <div className="profile-page">
                    <div className='home-banner'>
                        <Header className="position-absolute w-100" />
                        {/* <div className="container">
                            <div className="banner-content text-start">
                                <div className="">
                                    <h1 className="text-white">User Profile</h1>
                                    <h3 className="text-white">
                                        Home <i className="fa-solid fa-angle-right text-white mx-2 fs-6"></i> User Profile
                                    </h3>
                                </div>
                            </div>
                        </div> */}
                    </div>
                    <div className="">
                        <button
                            onClick={() => router.back()} // 🔹 navigate to previous page
                            className="btn btn-light shadow-sm m-3"
                        >
                            <i className="fa-solid fa-arrow-left me-2"></i> Back
                        </button>
                    </div>

                    <section className="container mt-3 mb-5">
                        <div className="row">
                            {/* Left Profile Card */}
                            <div className="col-lg-4">
                                <div className="row">
                                    <div className="col-12 col-md-6 col-lg-12">
                                        <div className="profileCard">
                                            <div>
                                                <div className="profileHeader"></div>
                                                {users &&
                                                    <div >
                                                        <img
                                                            src={profile.image || NoImg.src}
                                                            alt="Profile"
                                                            width={250}
                                                            height={250}
                                                            className="profileImage rounded-4"
                                                        />


                                                        <h3 className="text-center mt-3">{users.name}</h3>
                                                        <p className="text-center">
                                                            {users.streetaddress}
                                                        </p>
                                                    </div>
                                                }
                                                <div className="d-flex justify-content-center">
                                                    <Link href="/changepassword" className="btn bg-ffdef7 text-4b164c fw-semibold rounded-pill">
                                                        Change Password
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-12 col-md-6 col-lg-12">
                                        <div className="profileDetails">
                                            <div className="d-flex justify-content-between align-items-center">
                                                <h4>Personal Details</h4>
                                                {isEditing ? (
                                                    <>
                                                        {loading ? <button className="btn bg-4b164c text-white rounded-pill" >
                                                            Loading
                                                        </button> : <button className="btn bg-4b164c text-white rounded-pill " onClick={handleUpdateClick} >
                                                            Update
                                                        </button>}
                                                    </>
                                                ) : (
                                                    <button className="btn bg-ffdef7 text-4b164c fw-semibold rounded-pill" onClick={handleEditClick}>
                                                        Edit
                                                    </button>
                                                )}
                                            </div>
                                            <hr />
                                            {users &&
                                                <table className="table">
                                                    <tbody>
                                                        <tr>
                                                            <td style={{ width: '125px' }}>Name</td>
                                                            <td>
                                                                {isEditing ? (
                                                                    <input type="text" name="name" value={profile.name} onChange={handleChange} className="form-control" />
                                                                ) : (
                                                                    users.name
                                                                )}
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td style={{ width: '125px' }}>Email</td>
                                                            <td>{users.email}</td>
                                                        </tr>


                                                        <tr>
                                                            <td>Phone number</td>
                                                            <td>
                                                                {isEditing ? (
                                                                    <input type="text" name="phone" value={profile.phone} onChange={handleChange} className="form-control" />
                                                                ) : (
                                                                    users.phone
                                                                )}
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td>Street address</td>
                                                            <td>
                                                                {isEditing ? (
                                                                    <input type="text" name="streetaddress" value={profile.streetaddress} onChange={handleChange} className="form-control" />
                                                                ) : (
                                                                    users.streetaddress
                                                                )}
                                                            </td>
                                                        </tr>
                                                        {isEditing && (
                                                            <tr>
                                                                <td>Profile Image</td>
                                                                <td>
                                                                    <input type="file" accept="image/*" className="form-control mt-2 shadow-none" onChange={handleImageChange} />
                                                                </td>
                                                            </tr>
                                                        )}
                                                    </tbody>
                                                </table>
                                            }
                                        </div>
                                    </div>
                                </div>
                            </div>
                            {/* Right Details Section */}
                            <div className="col-lg-8">
                                <div className="profileDetails">
                                    <nav>
                                        <div className="nav nav-tabs mb-3" id="nav-tab" role="tablist">
                                            <button className="nav-link active" id="nav-home-tab" data-bs-toggle="tab" data-bs-target="#nav-home" type="button" role="tab" aria-controls="nav-home" aria-selected="true">My Favorites</button>

                                            <button className="nav-link" id="nav-post-tab" data-bs-toggle="tab" data-bs-target="#nav-post" type="button" role="tab" aria-controls="nav-post" aria-selected="false">My Post</button>
                                        </div>
                                    </nav>
                                    <div className="tab-content" id="nav-tabContent">
                                        <div className="tab-pane fade active show" id="nav-home" role="tabpanel" aria-labelledby="nav-home-tab">
                                            <div className="card mb-3 shadow-sm bg-faedf8 border-0 rounded-5 p-3">
                                                {posts?.data
                                                    ?.filter(post => post.favouriteToPostid !== null)
                                                    .map((post, index) => (
                                                        <div className="card border-0 mb-4 shadow-sm rounded-4 overflow-hidden" key={index}>
                                                            <div className="row g-0 align-items-center">
                                                                {/* Image section */}
                                                                <div className="col-md-3">
                                                                    <img
                                                                        src={post.favouriteToPostid?.image1 || NoImg.src}
                                                                        alt="Profile"
                                                                        width={150}
                                                                        height={150}
                                                                        className="img-fluid w-100 bg-white"
                                                                        style={{
                                                                            maxHeight: "230px",
                                                                            objectFit: "cover"
                                                                        }}
                                                                    />
                                                                </div>

                                                                {/* Content section */}
                                                                <div className="col-md-9">
                                                                    <div className="card-body">
                                                                        <h5 className="card-title">
                                                                            {post.favouriteToPostid?.title || "NA"}
                                                                        </h5>
                                                                        <p className="card-text">
                                                                            {post.favouriteToPostid?.description || "NA"}
                                                                        </p>

                                                                        <Link href={`/viewAdd/${post.favouriteToPostid?.slug}`} legacyBehavior>
                                                                            <a className="btn bg-4b164c text-white rounded-pill shadow me-2">
                                                                                View Post
                                                                            </a>
                                                                        </Link>

                                                                        <button
                                                                            className="btn btn-danger text-white rounded-pill shadow"
                                                                            onClick={() => {
                                                                                setActive(post?.favouriteToPostid?._id);
                                                                                favouriteClick(post?.favouriteToPostid?._id);
                                                                            }}
                                                                        >
                                                                            Remove From Favourite
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                            </div>
                                        </div>


                                        <div className="tab-pane fade" id="nav-post" role="tabpanel" aria-labelledby="nav-post-tab">
                                            {myProfile.length > 0 ? (
                                                myProfile.map((profile, index) => (
                                                    <div key={index} className="card mb-3 shadow-sm bg-faedf8 border-0 rounded-5">
                                                        <div className="row g-0">
                                                            <div className="col-md-3">
                                                                <div className="rounded-5 overflow-hidden">
                                                                    <img
                                                                        key={index}
                                                                        src={profile.image1 || NoImg.src} alt="Profile" width={150} height={150} className="img-fluid rounded-start w-100 bg-white" style={{ maxHeight: "230px", objectFit: 'cover' }} />
                                                                </div>
                                                            </div>
                                                            <div className="col-md-9">
                                                                <div className="card-body">
                                                                    <div key={index}>
                                                                        <h5 className="card-title">{profile.title}</h5>
                                                                        <p className="card-text">
                                                                            {profile.description.length > 30
                                                                                ? profile.description.substring(0, 30) + "..."
                                                                                : profile.description}
                                                                        </p>


                                                                        <Link href={`/myProfile1/${profile?.slug}`} className="btn bg-4b164c text-white rounded-pill shadow me-3">View Post</Link>
                                                                        <button
                                                                            className="btn btn-danger rounded-pill shadow"
                                                                            onClick={() => confirmDelete(profile?._id)}
                                                                        >
                                                                            Delete Post
                                                                        </button>
                                                                        <button
                                                                            className="btn bg-ffdef7 text-4b164c rounded-pill shadow ms-2"
                                                                            onClick={() => handleRepost(profile?._id)}
                                                                        >
                                                                            Repost Ad ($19.99)
                                                                        </button>
                                                                    </div>


                                                                    {/* Modal */}

                                                                    {showModal && (
                                                                        <div className="modal fade show d-block" tabIndex="-1" role="dialog">
                                                                            <div className="modal-dialog modal-dialog-centered" role="document">
                                                                                <div className="modal-content">
                                                                                    <div className="modal-header">
                                                                                        <h5 className="modal-title">Confirm Deletion</h5>
                                                                                        <button
                                                                                            type="button"
                                                                                            className="btn-close"
                                                                                            onClick={() => setShowModal(false)}
                                                                                        ></button>
                                                                                    </div>
                                                                                    <div className="modal-body">
                                                                                        <p>Do you really want to delete this post permanently?</p>
                                                                                    </div>
                                                                                    <div className="modal-footer">
                                                                                        <button
                                                                                            type="button"
                                                                                            className="btn btn-secondary"
                                                                                            onClick={() => setShowModal(false)}
                                                                                        >
                                                                                            No
                                                                                        </button>
                                                                                        <button
                                                                                            type="button"
                                                                                            className="btn btn-danger"
                                                                                            onClick={handleDelete}
                                                                                        >
                                                                                            Yes, Delete
                                                                                        </button>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    )}

                                                                    {/* Modal Backdrop */}
                                                                    {showModal && <div className="modal-backdrop fade show"></div>}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <p>No profile data available.</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
                <Footer />
            </div>

        </>
    )
}

export default UserProfile

