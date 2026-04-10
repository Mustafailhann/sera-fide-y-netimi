"use client";

import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";

interface FormattedInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'defaultValue'> {
    name: string;
    defaultValue?: string | number;
}

export function FormattedInput({ name, defaultValue = "", onChange, ...props }: FormattedInputProps) {
    const [displayValue, setDisplayValue] = useState("");

    useEffect(() => {
        if (defaultValue !== undefined && defaultValue !== null && defaultValue !== "") {
            setDisplayValue(Number(defaultValue).toLocaleString("tr-TR"));
        }
    }, [defaultValue]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        // Sadece rakamları al
        let rawValue = e.target.value.replace(/[^0-9]/g, "");
        if (rawValue) {
            setDisplayValue(Number(rawValue).toLocaleString("tr-TR"));
        } else {
            setDisplayValue("");
        }
        if (onChange) onChange(e);
    };

    // Veritabanına gidecek olan saf noktasız (matematiksel) değer
    const hiddenValue = displayValue.replace(/\./g, "");

    return (
        <>
            <Input
                type="text"
                inputMode="numeric"
                value={displayValue}
                onChange={handleChange}
                {...props}
            />
            <input type="hidden" name={name} value={hiddenValue} />
        </>
    );
}
