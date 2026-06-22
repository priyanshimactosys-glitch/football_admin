import React, { useState, useRef } from "react";
import { Modal } from "react-bootstrap";
import { _Map } from "../../../../Utilities/Utilities";
import Images from "../../../../components/images";
import Slider from "react-slick";
import { Trans } from "react-i18next";
import LazyImage from "LazyImage";


const PropsHTPModal = ({ showHtp, closeHTP, isResponsive}) => {

    const [index, setIndex] = useState(0);
    const sliderRef = useRef(null);
 
    const beforeChange = (prev, next) => {
       setIndex(next);
    };
 
    const renderItem = (item) => {
       return (
          <div className="how_to_play_view">
             <div className="How_header_text">
                <Trans>How to Play Props Fantasy?</Trans>
             </div>
             <div className="bottom_text">
                <div className="text_heading_bottom">{item.heading}</div>
                <div className="text_detai_bottom">{item.text}</div>
             </div>
             <div className="How_play_img">
                <LazyImage src={item.img} alt="" />
             </div>            
          </div>
       );
    };
 
    const settings = {
       dots: false,
       infinite: false,
       speed: 500,
       slidesToShow: 1,
       slidesToScroll: 1,
       beforeChange: beforeChange,
    };
 
    const next = () => {
       sliderRef.current.slickNext();
    };
 
    const previous = () => {
       sliderRef.current.slickPrev();
    };
 
    const sliderDataProps = [
       {
          img: Images.PROPSHTP_1,
          heading: <Trans>Props Fantasy</Trans>,
          status: 1,
          text: <Trans>Select the most sought after players from various positions for a match and predict more or less for the prop selected. Pledge for returns</Trans>,
       },
       {
          img: Images.PROPSHTP_2,
          heading: <Trans>Select players</Trans>,
          status: 2,
          text: <Trans>Choose the players for the upcoming matches from the props available</Trans>,
       },
       {
          img: Images.PROPSHTP_3,
          heading: <Trans>Predict and Pledge</Trans>,
          status: 3,
          text: <Trans>Predict the prop value movement towards more or less according to your judgement and pledge your investment</Trans>,
       },
       {
          img: Images.PROPSHTP_4,
          heading: <Trans>Where you Stand</Trans>,
          status: 4,
          text: <Trans>Check your probable winning based on the real time scores and your prediction perfection</Trans>,
       },
    ];
 

    return (
        <Modal
        show={showHtp}
        onHide={closeHTP}
        bsSize="large"
        dialogClassName="ui-htwop-modal"
        className="stock-f"
        bsClass={`${isResponsive ? 'responsive-modal' : 'moduleft-modal'} modal`}
     >
        <Modal.Body onClick={closeHTP}>
           <a href className="modal-close" onClick={closeHTP}>
              <i className="icon-close" style={{ color: "#212121" }}></i>
           </a>
           <div onClick={(e) => e.stopPropagation()} className={"c-view"}>
              <Slider ref={sliderRef} {...settings}>
                 {_Map(sliderDataProps, (item, idx) => {
                    return renderItem(item);
                 })}
              </Slider>
              <div className="htwoplay-slider-bttm">
                 <div className="slider-number">
                    <span className="htwoplay-number">{index + 1}</span>
                    /4
                 </div>
                 <div className="htwoplay-buttons-group">
                    <button
                       type="button"
                       className="htp-button-prev"
                       disabled={index === 0}
                       onClick={previous}
                    >
                       <i className="icon-double-arrow"></i>
                    </button>
                    <button
                       type="button"
                       className="htp-button-next"
                       disabled={index === 4}
                       onClick={next}
                    >
                       <i className="icon-double-arrow"></i>
                    </button>
                 </div>
              </div>
           </div>
        </Modal.Body>
     </Modal>
    )
}

export default PropsHTPModal