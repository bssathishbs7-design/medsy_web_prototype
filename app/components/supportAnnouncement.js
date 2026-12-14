"use client"
import "../styles/scss/components/supportAnnouncement.scss"

const SupportAnnouncement = () => {
    const announcementData = [
        { content: 'Lorem ipsum dolor sit amet consectetur. Urna nibh ut purus mi posuere amet malesuada. Donec non.', img: '/assests/images/relatedImg1.jpeg' },
        { content: 'Lorem ipsum dolor sit amet consectetur. Lorem nisl urna mi sed enim porttitor. Purus ultricies nisl risus.', img: '/assests/images/relatedImg2.jpeg' },
        { content: 'Lorem ipsum dolor sit amet consectetur. Leo ridiculus duis pellentesque et et elit eget habitasse. Senectus feugiat vulputate vel eget purus at.', img: '/assests/images/relatedImg3.jpeg' },
        { content: 'Lorem ipsum dolor sit amet consectetur. Netus dolor neque eu magna dignissim. Sit condimentum etiam.', img: '/assests/images/relatedImg4.jpeg' },
    ]

    return (
        <div className="announcement-main-wrapper d-flex-col">
            <div className="announcement-wrapper">
                <span className="announcement-title">Announcements</span>
            </div>
            <div className="announcement-content-main-wrapper  d-flex-col gap-8">
                {announcementData.map((item, index) => {
                    return (
                        <div key={index} className="announcement-card d-flex-al gap-8">
                            <img className="announcement-img" alt="announcement" src={item?.img}></img>
                            <p className="announcement-card-para">{item?.content}</p>
                        </div>
                    )
                })}
            </div>

        </div>
    )
}
export default SupportAnnouncement;