import React, { useEffect, useState } from 'react';
import Style from './onb.module.css'
import Validation from "helper/Validation";
import { Trans } from 'react-i18next';
const FloatingInput = ({ id, label, type = 'text', validate, onChange, info, value: _value, className = '', iconClass = '', children, name = '', password = '', isGray = false, ...props }) => {
  const [value, setValue] = useState(_value);
  const [error, setError] = useState('');
  const [openEye, setOpenEye] = useState(false);
  const handleChange = (e) => {
    const newVal = e.target.value;
    setValue(newVal);

    if (validate) {
      const errorMsg = validate(newVal);
      setError(errorMsg);
    }

    if (onChange) {
      onChange(e, newVal);
    }
  };

  const clearFiled = () => {
    setValue('')
    setError('')
    onChange({
      target: {
        name: name,
        value: ''
      }
    }, '');
  }

  useEffect(() => {
    if (name && _value != '') {
      setValue(_value);
      if (name == 'confirm_password' && _value != '') {  
        setError(_value != password && password != '' ? VALIDATION_TEXT[name] : '');
      } else {
        setError(Validation.validate(name, _value) == 'error' ? VALIDATION_TEXT[name] : '');
      }
    } else if (name && _value == '') {
      setError('')
    }
  }, [_value]);
  

  return (
    <>
      <label className={`${Style['form-control']} ${className}`}>
        <input
          name={name}
          id={id}
          type={type == 'password' && openEye ? 'text' : type}
          className={`${Style.input} ${error ? Style.error : ''} ${isGray ? Style.gray_input : ''}`}
          placeholder=" "
          value={value}
          onChange={handleChange}
          {...props} />
        <span htmlFor={id} className={Style['lbl']}>{label}</span>
        {
          type != 'password' &&
          <i className={`icon-ot-cancel ${Style.clear_icn}`} onClick={() => clearFiled()} />
        }
        {
          iconClass != '' &&
          <>
            {
              type == 'password' ?
                <i className={`${Style.in_icon} ${type == 'password' ? `${openEye ? 'icon-eye' : 'icon-eye-cancel'} ${Style.always_show}` : ''}`} onClick={() => setOpenEye(prev => !prev)} />
                :
                <i className={`${iconClass} ${Style.in_icon}`} />
            }
          </>
        }
      </label>
      <div className={Style.floating_input_gap}>
        {children}
        {info && <div className={Style.in_info}>{info}</div>}
        {error && <div className={Style.in_error}><Trans>{error}</Trans></div>}
      </div>
    </>
  );
}
export default FloatingInput;


const VALIDATION_TEXT = {
  "user_name": "Username length should be between 3-25 characters.",
  "email": "Invalid Email ID",
  "referral_code": "Please enter a valid referral code.",
  "old_password": "Please enter current password",
  "password": "The password field must be 8-50 characters in length",
  "confirm_password": "Password and confirm password should be same."
}