"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { IoIosStar } from "react-icons/io";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { ReviewSchema } from "@/schemas/product";
import FormError from "@/components/ui/form-error";
import { useActionFeedback } from "@/hooks/use-action-feedback";
import { addReview, editReview } from "@/actions/reviews.action";
import Spinner from "@/components/ui/spinner";

type Props = {
  productId: string;
  isEditing?: boolean;
  comment?: string;
  rating?: number;
  reviewId?: string;
  setIsEditing?: React.Dispatch<React.SetStateAction<boolean>>;
};

const CustomRateReviewBox = ({
  productId,
  comment,
  isEditing,
  rating,
  reviewId,
  setIsEditing,
}: Props) => {
  const [hoverRating, setHoverRating] = useState(0);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const report = useActionFeedback();

  const form = useForm<z.infer<typeof ReviewSchema>>({
    resolver: zodResolver(ReviewSchema),
    defaultValues: {
      rating: rating ? rating : 0,
      comment: comment ? comment : "",
      productId: productId,
      reviewId: reviewId,
    },
  });

  const handleSubmit = async (values: z.infer<typeof ReviewSchema>) => {
    setLoading(true);
    setError("");
    const res = isEditing ? await editReview(values) : await addReview(values);
    setLoading(false);

    if (!report(res)) {
      setError(res.message); // the draft stays put so it can be retried
      return;
    }
    if (isEditing) setIsEditing?.(false);
    else form.reset();
  };

  return (
    <div className="flex flex-col gap-3 p-5">
      <span className="text-lg font-medium">
        {isEditing ? "Edit your review" : "You bought this. How was it?"}
      </span>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="comment"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder="What did you like or dislike?"
                    aria-label="Your review"
                    className="w-full"
                    rows={5}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="rating"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between">
                <div
                  className="flex gap-3"
                  role="radiogroup"
                  aria-label="Rating"
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      role="radio"
                      aria-checked={field.value === star}
                      aria-label={`${star} star${star > 1 ? "s" : ""}`}
                      onClick={() => field.onChange(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                    >
                      <IoIosStar
                        className={`h-7 w-7 cursor-pointer ${
                          (hoverRating || field.value) >= star
                            ? "text-yellow-400"
                            : "text-muted-foreground"
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  {isEditing && (
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      style={{ margin: "0" }}
                      onClick={() => {
                        if (setIsEditing) setIsEditing(false);
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                  <Button
                    size={"lg"}
                    style={{
                      margin: "0",
                    }}
                    type="submit"
                    disabled={loading || !form.formState.isValid}
                  >
                    {loading ? (
                      <div className="h-5 w-5">
                        <Spinner className="text-white" />
                      </div>
                    ) : (
                      <>Submit</>
                    )}
                  </Button>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormError message={error} />
        </form>
      </Form>
    </div>
  );
};

export default CustomRateReviewBox;
