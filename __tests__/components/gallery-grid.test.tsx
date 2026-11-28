import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GalleryGrid } from "@/components/gallery-grid";
import { albumCategories, albums as placeholders } from "@/data/albums";

const albums = placeholders.map((album) => ({
  ...album,
  photos: [{
    ...album.photos[0],
    image: {
      _type: "image" as const,
      asset: { url: "https://cdn.sanity.io/images/project/production/photo.jpg" },
    },
  }],
}));

describe("GalleryGrid", () => {
  it("renders all category filter buttons", () => {
    render(<GalleryGrid albums={albums} />);
    for (const cat of albumCategories) {
      expect(
        screen.getByRole("button", { name: cat.label }),
      ).toBeInTheDocument();
    }
  });

  it("renders all album titles on initial load", () => {
    render(<GalleryGrid albums={albums} />);
    for (const album of albums) {
      expect(screen.getByText(album.title)).toBeInTheDocument();
    }
  });

  it("counts published photos, not placeholder metadata", () => {
    render(<GalleryGrid albums={albums} />);
    expect(screen.getAllByText("1 photo")).toHaveLength(albums.length);
  });

  it("omits links to empty albums and suppresses redundant filters", () => {
    render(<GalleryGrid albums={[albums[0], placeholders[1]]} />);
    expect(screen.getByRole("link", { name: /school supplies drive/i })).toHaveAttribute(
      "href",
      "/gallery/school-supplies-drive-2024",
    );
    expect(screen.queryByText(placeholders[1].title)).not.toBeInTheDocument();
    expect(screen.queryByRole("group", { name: /filter albums/i })).not.toBeInTheDocument();
  });

  it("renders a real album cover image when Sanity provides one", () => {
    render(
      <GalleryGrid
        albums={[
          {
            ...albums[0],
            coverImage: {
              _type: "image",
              alt: "Students holding donated notebooks",
              asset: {
                url: "https://cdn.sanity.io/images/project/production/cover.jpg",
              },
            },
          },
        ]}
      />,
    );

    const image = screen.getByRole("img", {
      name: "Students holding donated notebooks",
    });
    expect(image.getAttribute("src")).toContain(
      encodeURIComponent(
        "https://cdn.sanity.io/images/project/production/cover.jpg",
      ),
    );
  });

  it("filters albums when a category button is clicked", () => {
    render(<GalleryGrid albums={albums} />);
    const educationAlbums = albums.filter((a) => a.category === "Education");
    const nonEducationAlbums = albums.filter((a) => a.category !== "Education");

    fireEvent.click(screen.getByRole("button", { name: "Education" }));

    for (const album of educationAlbums) {
      expect(screen.getByText(album.title)).toBeInTheDocument();
    }
    for (const album of nonEducationAlbums) {
      expect(screen.queryByText(album.title)).not.toBeInTheDocument();
    }
  });

  it("clicking All shows all albums again after filtering", () => {
    render(<GalleryGrid albums={albums} />);
    fireEvent.click(screen.getByRole("button", { name: "Education" }));
    fireEvent.click(screen.getByRole("button", { name: "All" }));

    for (const album of albums) {
      expect(screen.getByText(album.title)).toBeInTheDocument();
    }
  });

  it("marks the active filter button with aria-pressed=true", () => {
    render(<GalleryGrid albums={albums} />);
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: "Community" }));
    expect(screen.getByRole("button", { name: "Community" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });
});
