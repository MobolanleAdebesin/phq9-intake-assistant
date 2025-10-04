import { getSupabaseClient } from "@/lib/supabaseClient";
import { NextRequest, NextResponse } from "next/server";

export async function getPhq9Questions(){
    const supabase = getSupabaseClient();
    const {data, error} = await supabase
    .from("form_questions")
    .select()
    // .eq("form_name", "PHQ-9 Teen")
    // .order("question_number", {ascending: true});
    if(error){
        return NextResponse.json({error: error.message}, {status: 500});
    }
    console.log(data)
    return data.map((q) => ({
        number: q.question_number,
        text: q.question_text,
        options: q.response_options as Record<string, string>
    }))

}