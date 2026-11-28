import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AlbumPhotoGrid } from "@/components/album-photo-grid";

describe("AlbumPhotoGrid", () => {
  it("renders real photo images when Sanity media is present", () => {
    render(
      <AlbumPhotoGrid
        albumTitle="School Supplies Drive"
        photos={[
          {
            id: "photo-1",
            title: "Students receiving school bags",
            image: {
              _type: "image",
              alt: "Students receiving school bags outside a classroom",
              asset: {
                url: "https://cdn.sanity.io/images/project/production/photo.jpg",
              },
            },
          },
        ]}
      />,
    );

    const image = screen.getByRole("img", {
      name: "Students receiving school bags outside a classroom",
    });
    expect(image.getAttribute("src")).toContain(
      encodeURIComponent(
        "https://cdn.sanity.io/images/project/production/photo.jpg",
      ),
    );
    fireEvent.click(screen.getByRole("button", { name: /view photo/i }));
    expect(within(screen.getByRole("dialog")).getByRole("img")).toHaveAttribute("src", image.getAttribute("src"));
  });

  it("does not offer a photo control when no image is present", () => {
    render(
      <AlbumPhotoGrid
        albumTitle="School Supplies Drive"
        photos={[{ id: "photo-1", title: "Notebook distribution" }]}
      />,
    );

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByText(/no photos have been published/i)).toBeInTheDocument();
  });
});
