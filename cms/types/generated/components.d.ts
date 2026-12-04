import type { Schema, Struct } from '@strapi/strapi';

export interface SharedBuildStep extends Struct.ComponentSchema {
  collectionName: 'components_shared_build_steps';
  info: {
    description: 'A stacked process card: stage, weeks, specs and photo';
    displayName: 'Build Step';
    icon: 'hammer';
  };
  attributes: {
    body: Schema.Attribute.Text;
    image: Schema.Attribute.Media<'images'>;
    specs: Schema.Attribute.Component<'shared.spec', true>;
    title: Schema.Attribute.String & Schema.Attribute.Required;
    weeks: Schema.Attribute.String;
  };
}

export interface SharedDiscipline extends Struct.ComponentSchema {
  collectionName: 'components_shared_disciplines';
  info: {
    description: 'A full-height craft panel (Construction / Interiors)';
    displayName: 'Discipline';
    icon: 'briefcase';
  };
  attributes: {
    body: Schema.Attribute.Text;
    image: Schema.Attribute.Media<'images'>;
    insetImage: Schema.Attribute.Media<'images'>;
    linkHref: Schema.Attribute.String;
    linkLabel: Schema.Attribute.String;
    number: Schema.Attribute.String;
    services: Schema.Attribute.JSON;
    statLabel: Schema.Attribute.String;
    statValue: Schema.Attribute.String;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedFaq extends Struct.ComponentSchema {
  collectionName: 'components_shared_faqs';
  info: {
    displayName: 'FAQ';
    icon: 'question';
  };
  attributes: {
    answer: Schema.Attribute.Text & Schema.Attribute.Required;
    question: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedFeature extends Struct.ComponentSchema {
  collectionName: 'components_shared_features';
  info: {
    displayName: 'Feature';
    icon: 'check';
  };
  attributes: {
    body: Schema.Attribute.Text;
    icon: Schema.Attribute.Enumeration<
      ['pricing', 'quality', 'schedule', 'team']
    > &
      Schema.Attribute.DefaultTo<'pricing'>;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedHeroStage extends Struct.ComponentSchema {
  collectionName: 'components_shared_hero_stages';
  info: {
    displayName: 'Hero Stage';
    icon: 'layer';
  };
  attributes: {
    body: Schema.Attribute.Text;
    kicker: Schema.Attribute.String & Schema.Attribute.Required;
    label: Schema.Attribute.String & Schema.Attribute.Required;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedLink extends Struct.ComponentSchema {
  collectionName: 'components_shared_links';
  info: {
    displayName: 'Link';
    icon: 'link';
  };
  attributes: {
    external: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    href: Schema.Attribute.String & Schema.Attribute.Required;
    label: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedNumberedItem extends Struct.ComponentSchema {
  collectionName: 'components_shared_numbered_items';
  info: {
    displayName: 'Numbered Item';
    icon: 'bulletList';
  };
  attributes: {
    body: Schema.Attribute.Text;
    number: Schema.Attribute.String & Schema.Attribute.Required;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedSectionHeading extends Struct.ComponentSchema {
  collectionName: 'components_shared_section_headings';
  info: {
    displayName: 'Section Heading';
    icon: 'heading';
  };
  attributes: {
    body: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    linkHref: Schema.Attribute.String;
    linkLabel: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface SharedSeo extends Struct.ComponentSchema {
  collectionName: 'components_shared_seos';
  info: {
    displayName: 'SEO';
    icon: 'search';
  };
  attributes: {
    metaDescription: Schema.Attribute.Text;
    metaTitle: Schema.Attribute.String;
    ogImage: Schema.Attribute.Media<'images'>;
  };
}

export interface SharedShowcaseItem extends Struct.ComponentSchema {
  collectionName: 'components_shared_showcase_items';
  info: {
    description: 'A photographed project or site moment: hero slide, work card or collage tile';
    displayName: 'Showcase Item';
    icon: 'picture';
  };
  attributes: {
    alt: Schema.Attribute.String;
    area: Schema.Attribute.String;
    category: Schema.Attribute.String;
    href: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'>;
    place: Schema.Attribute.String;
    title: Schema.Attribute.String & Schema.Attribute.Required;
    year: Schema.Attribute.String;
  };
}

export interface SharedSpec extends Struct.ComponentSchema {
  collectionName: 'components_shared_specs';
  info: {
    description: 'Material / dimension callout';
    displayName: 'Spec';
    icon: 'layer';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
    value: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedStat extends Struct.ComponentSchema {
  collectionName: 'components_shared_stats';
  info: {
    displayName: 'Stat';
    icon: 'chart-bar';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
    value: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedValue extends Struct.ComponentSchema {
  collectionName: 'components_shared_values';
  info: {
    displayName: 'Value';
    icon: 'star';
  };
  attributes: {
    description: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'shared.build-step': SharedBuildStep;
      'shared.discipline': SharedDiscipline;
      'shared.faq': SharedFaq;
      'shared.feature': SharedFeature;
      'shared.hero-stage': SharedHeroStage;
      'shared.link': SharedLink;
      'shared.numbered-item': SharedNumberedItem;
      'shared.section-heading': SharedSectionHeading;
      'shared.seo': SharedSeo;
      'shared.showcase-item': SharedShowcaseItem;
      'shared.spec': SharedSpec;
      'shared.stat': SharedStat;
      'shared.value': SharedValue;
    }
  }
}
