import React, { Suspense } from "react";
import { Modal } from "react-bootstrap";
import  { AL } from "../helper/AppLabels";
import  { AppLabels } from "../helper/AppLabels";
import { _Map } from "../Utilities/Utilities";
import Images from "../components/images";
import Slider from "react-slick";
import { Trans } from "react-i18next";
import LazyImage from "LazyImage";

export default class PickemTournamentHTP extends React.Component {
  constructor(props, context) {
    super(props, context);
    this.state = {
      showRules: false,
      mShow: this.props.mShow,
      sliderData : [
        {
          img: Images.PICKEM_HTP_IMG1,
          heading: <Trans>What's Pick'em Tournament?</Trans>,
          status: 1,
          text: AppLabels.HTP_PICKEM_TEXT_1,
        },
        {
          img: Images.PICKEM_HTP_IMG2,
          heading: AppLabels.PICKEM_HEADING_1,
          status: 2,
          text: AppLabels.HTP_PICKEM_TEXT_2,
        },
        {
          img: Images.PICKEM_HTP_IMG3,
          heading: <Trans>Apply Boosters</Trans>,
          status: 3,
          text: <Trans>Apply boosters to double up the winning credits for correct predictions and increase your chances to rank high on the leaderboard.</Trans>,
        },
        {
          img: Images.PICKEM_HTP_IMG4,
          heading: <Trans>Where you Stand</Trans>,
          status: 4,
          text: <Trans>Check your ranking based on the total points accumulated over the tournament and find your position on the leaderboard.</Trans>,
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
          <Trans>How to Play Pick’em?</Trans>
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
                                /4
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
                                  disabled={index === 4}
                                  onClick={this.next}
                                >
                                  <i className="icon-double-arrow"></i>
                                </button>
                              </div>
                            </div>
                            <div className="bottom-text-view">
                              <Trans>See Pick 'em</Trans>{" "}
                              <span onClick={this.props.rulesModal}>
                                {AL.SCORING_RULES}
                              </span>
                            </div>
                  </Suspense>
                </div>
              </Modal.Body>
            </Modal>
    );
  }
}
