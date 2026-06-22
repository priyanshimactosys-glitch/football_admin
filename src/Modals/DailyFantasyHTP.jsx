import React, { Suspense } from "react";
import { Modal } from "react-bootstrap";
import  { AL } from "../helper/AppLabels";
import  { AppLabels } from "../helper/AppLabels";
import { _Map, Utilities } from "../Utilities/Utilities";
import Images from "../components/images";
import Slider from "react-slick";
import LazyImage from "LazyImage";

export default class DailyFantasyHTP extends React.Component {
  constructor(props, context) {
    super(props, context);
    this.state = {
      showRules: false,
      mShow: this.props.mShow,
      sliderData : [
        {
          img: Utilities.getMasterData().int_version == "1" ? Images.DFS_INT11 :  Images.DFS_IMG_1,
          heading: AppLabels.DAILY_FANTASY,
          status: 1,
          text: AppLabels.DAILY_FANTASY_DETAILS_1,
        },
        {
          img: Utilities.getMasterData().int_version == "1" ? Images.DFS2 : Images.DFS_IMG_2,
          heading: AppLabels.HTP_DFS_LB1,
          status: 2,
          text: Utilities.getMasterData().int_version == "1" ? AppLabels.DAILY_FANTASY_DETAILS2_INT : AppLabels.DAILY_FANTASY_DETAILS_2,
        },
        {
          img: Utilities.getMasterData().int_version == "1" ? Images.DFS3 : Images.DFS_IMG_3,
          heading: AppLabels.HTP_DFS_LB2,
          status: 3,
          text: AppLabels.DAILY_FANTASY_DETAILS_3,
        },
        {
          img: Utilities.getMasterData().int_version == "1" ? Images.DFS4 : Images.DFS_IMG_4,
          heading: AppLabels.THE_CAPTIONS,
          status: 4,
          text: AppLabels.DAILY_FANTASY_DETAILS_4,
        },
        {
          img: Utilities.getMasterData().int_version == "1" ? Images.DFS6 : Images.DFS_IMG_6,
          heading: AppLabels.SP_LBY_CM_HEADING6,
          status: 6,
          text: AppLabels.DAILY_FANTASY_DETAILS_6,
        }
      ]
    };
  }
  state = { index: 0 };
  next = () => {
    this.slider.slickNext();
  };
  previous = () => {
    this.slider.slickPrev();
  };

   beforeChange = (prev, next) => {
    this.setState({ index: next });
  };

 
  renderItem = (item) => {
    return (
      <>
        <div className="how_to_play_view">
          <div className="How_header_text" >
          {AppLabels.HTP_DFS}
          </div>
          <div className="bottom_text">
            <div className="text_heading_bottom">{item.heading}</div>
            <div className="text_detai_bottom">{item.text}</div>
          </div>
          <div className="How_play_img">
            <LazyImage src={item.img} alt="" />
          </div>
          
        </div>
      </>
    );
  };

  render() {
    const index = this.state.index;
    const { mHide, isResponsive } = this.props;
    const { sliderData } = this.state;
    const settings = {
        dots: false,
        infinite: false,
        speed: 500,
        slidesToShow: 1,
        slidesToScroll: 1,
        beforeChange :this.beforeChange
      };

    return (
          <React.Fragment>
            <Modal
              show={this.state.mShow}
              onHide={mHide}
              bsSize="large"
            dialogClassName="ui-htwop-modal"
              className="stock-f"
              bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}
            >
              <Modal.Body>
                <a href className="modal-close" onClick={mHide}>
                  <i className="icon-close" style={{ color: "#212121" }}></i>
                </a>

                <div onClick={(e) => e.stopPropagation()} className={"c-view"}>
                  <Suspense fallback={<div />}>
                    <Slider ref={(c) => (this.slider = c)} {...settings}>
                      {_Map(sliderData, (item, idx) => {
                        return (
                            this.renderItem(item)
                        );
                      })}
                    </Slider>
                    <div className="htwoplay-slider-bttm">
                              <div className="slider-number">
                                <span className="htwoplay-number">
                                {(index || 0) + 1}
                                </span>
                                /5
                              </div>
                              <div className="htwoplay-buttons-group">
                                <button
                                  type="button"
                                  className="htp-button-prev"
                                  disabled={(index || 0) === 0}
                                  onClick={this.previous}
                                >
                                  <i className="icon-double-arrow"></i>
                                </button>

                                <button
                                  type="button"
                                  className="htp-button-next"
                                  disabled={index === 5}
                                  onClick={this.next}
                                >
                                  <i className="icon-double-arrow"></i>
                                </button>
                              </div>
                            </div>
                            <div className="bottom-text-view">
                              {AppLabels.SEE_DAILY_FANTASY}{" "}
                              <span onClick={this.props.rulesModal}>
                                {AL.SCORING_RULES}
                              </span>
                            </div>
                  </Suspense>
                </div>
              </Modal.Body>
            </Modal>
          </React.Fragment>
    );
  }
}
