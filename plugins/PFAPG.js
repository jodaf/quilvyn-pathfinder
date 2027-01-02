/*
Copyright 2026, James J. Hayes

This program is free software; you can redistribute it and/or modify it under
the terms of the GNU General Public License as published by the Free Software
Foundation; either version 2 of the License, or (at your option) any later
version.

This program is distributed in the hope that it will be useful, but WITHOUT ANY
WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A
PARTICULAR PURPOSE. See the GNU General Public License for more details.

You should have received a copy of the GNU General Public License along with
this program; if not, write to the Free Software Foundation, Inc., 59 Temple
Place, Suite 330, Boston, MA 02111-1307 USA.
*/

/*jshint esversion: 6 */
/* jshint forin: false */
/* globals Pathfinder, QuilvynRules, QuilvynUtils, SRD35 */
"use strict";

/*
 * This module loads the rules from Pathfinder Advanced Players Guide. The
 * PFAPG function contains methods that load rules for particular parts of
 * rules; raceRules for character races, shieldRules for shields, etc. These
 * member methods can be called independently in order to use a subset of the
 * rules. Similarly, the constant fields of PFAPG (FEATS, RACES, etc.) can be
 * manipulated to modify the choices.
 */
function PFAPG(edition, rules) {

  if(window.Pathfinder == null) {
    alert('The PFAPG module requires use of the Pathfinder module');
    return;
  }

  if(rules == null)
    rules = Pathfinder.rules;

  PFAPG.aideRules(rules, PFAPG.ANIMAL_COMPANIONS, PFAPG.FAMILIARS);
  PFAPG.combatRules(rules, PFAPG.ARMORS, PFAPG.SHIELDS, PFAPG.WEAPONS);
  PFAPG.magicRules
    (rules, PFAPG.SCHOOLS, PFAPG.SPELLS, PFAPG.SPELLS_LEVELS_ADDED);
  PFAPG.talentRules(rules, PFAPG.FEATS, PFAPG.FEATURES, {}, {}, {});
  PFAPG.identityRules(
    rules, {}, PFAPG.CLASSES, PFAPG.DEITIES, {}, PFAPG.RACES, {}, PFAPG.TRAITS,
    PFAPG.PRESTIGE_CLASSES, PFAPG.NPC_CLASSES
  );

  for(let c in PFAPG.CLASSES) {
    QuilvynUtils.getAttrValueArray(PFAPG.CLASSES[c], 'Selectables').forEach(s=>{
      if(s.match(/:Archetype|:Mystery|:Order|:Patron/)) {
        rules.defineChoice
          ('subclasses', c + ' - ' + s.replace(/^\d+:/, '').replace(/:.*/, ''));
      }
    });
  }

  rules.defineChoice('preset', 'selectableFeatures:Subclass,set,subclasses');
  rules.randomizeOneAttribute = PFAPG.randomizeOneAttribute;

}

PFAPG.VERSION = '2.4.1.2';

PFAPG.ANIMAL_COMPANIONS = {
  // Eidolons share stats w/animal companions with modified calculations.
  // Damage is calculated from evolutions.
  'Biped Eidolon':
    'Str=16 Dex=12 Con=13 Int=7 Wis=10 Cha=11 HD=0 AC=13 Attack=3 Dam=0 ' +
    'Size=M Speed=20', // Save F/R/W: G/B/G
  'Quadruped Eidolon':
    'Str=14 Dex=14 Con=13 Int=7 Wis=10 Cha=11 HD=0 AC=14 Attack=2 Dam=0 ' +
    'Size=M Speed=20', // Save F/R/W: G/G/B
  'Serpentine Eidolon':
    'Str=12 Dex=16 Con=13 Int=7 Wis=10 Cha=11 HD=0 AC=15 Attack=1 Dam=0 ' +
    'Size=M Speed=20' // Save F/R/W: B/G/G
};
PFAPG.ARMORS = {
  'Agile Breastplate':'AC=6 Weight=Medium Dex=3 Skill=-4 Spell=25',
  'Agile Half-Plate':'AC=8 Weight=Medium Dex=0 Skill=-7 Spell=40',
  'Armored Coat':'AC=4 Weight=Medium Dex=3 Skill=-2 Spell=20',
  'Quilted Cloth':'AC=1 Weight=Light Dex=8 Skill=0 Spell=10',
  'Wooden':'AC=3 Weight=Light Dex=3 Skill=-1 Spell=15'
};
PFAPG.FAMILIARS = {
  // Attack, Dam, AC include all modifiers
  'Centipede':
    'Str=1 Dex=17 Con=10 Int=0 Wis=10 Cha=2 HD=1 AC=17 Attack=5 Dam=1d3-5 ' +
    'Size=T',
  'Crab':
    'Str=7 Dex=15 Con=12 Int=0 Wis=10 Cha=2 HD=1 AC=18 Attack=0 Dam=2@1d2-2 ' +
    'Size=T',
  // Dog + young: Size -1 (AC, Attack +1) Dam -1 die step Str -4 Con -4 Dex +4
  'Fox':
    'Str=9 Dex=17 Con=11 Int=2 Wis=12 Cha=6 HD=1 AC=14 Attack=4 Dam=1d3+1 ' +
    'Size=T',
  // Octopus + young
  'Octopus':
    'Str=8 Dex=21 Con=10 Int=2 Wis=13 Cha=3 HD=2 AC=16 Attack=6 Dam=1d2+1 ' +
    'Size=T',
  'Scorpion':
    'Str=3 Dex=16 Con=10 Int=0 Wis=10 Cha=2 HD=1 AC=18 Attack=5 Dam=1d2-4 ' +
    'Size=T',
  'Spider':
    'Str=3 Dex=21 Con=10 Int=0 Wis=10 Cha=2 HD=1 AC=18 Attack=7 Dam=1d3-4 ' +
    'Size=T'
};
PFAPG.FEATS = {
  'Additional Traits':'Type=General',
  'Arcane Blast':'Type=General Require=casterLevelArcane,"casterLevel >= 10"',
  'Arcane Shield':'Type=General Require=casterLevelArcane,"casterLevel >= 10"',
  'Arcane Talent':
    'Type=General Require="charisma >= 10","race =~ \'Elf|Gnome\'"',
  'Aspect Of The Beast (Claws Of The Beast)':
    'Type=General ' +
    'Require=' +
      '"features.Wild Shape || rangerFeatures.Combat Style (Natural Weapon)"',
  'Aspect Of The Beast (Night Senses)':
    'Type=General ' +
    'Require=' +
      '"features.Wild Shape || rangerFeatures.Combat Style (Natural Weapon)"',
  "Aspect Of The Beast (Predator's Leap)":
    'Type=General ' +
    'Require=' +
      '"features.Wild Shape || rangerFeatures.Combat Style (Natural Weapon)"',
  'Aspect Of The Beast (Wild Instinct)':
    'Type=General ' +
    'Require=' +
      '"features.Wild Shape || rangerFeatures.Combat Style (Natural Weapon)"',
  'Bashing Finish':
    'Type=General,Fighter ' +
    'Require=' +
      '"features.Improved Shield Bash",' +
      '"features.Shield Master",' +
      '"features.Two-Weapon Fighting",' +
      '"baseAttack >= 11"',
  'Bloody Assault':
    'Type=General,Fighter ' +
    'Require="strength >= 13","features.Power Attack","baseAttack >= 6"',
  'Bodyguard':'Type=General,Fighter Require="features.Combat Reflexes"',
  "In Harm's Way":'Type=General,Fighter Require="features.Bodyguard"',
  // Also, age >= 100
  'Breadth Of Experience':
    'Type=General ' +
    // Allow Elf subraces; disallow Half-Elf
    'Require="race =~ \'Dwarf|^Elf| Elf|Gnome\'"',
  'Bull Rush Strike':
    'Type=General,Fighter ' +
    'Require=' +
      '"strength >= 13",' +
      '"features.Improved Bull Rush",' +
      '"features.Power Attack",' +
      '"baseAttack >= 9"',
  'Charge Through':
    'Type=General,Fighter ' +
    'Require=' +
      '"strength >= 13",' +
      '"features.Improved Overrun",' +
      '"features.Power Attack",' +
      '"baseAttack >= 1"',
  'Childlike':'Type=General Require="charisma >= 13","race =~ \'Halfling\'"',
  'Cockatrice Strike':
    'Type=General,Fighter ' +
    'Require=' +
      '"features.Improved Unarmed Strike",' +
      '"features.Gorgon\'s Fist",' +
      '"features.Medusa\'s Wrath",' +
      '"baseAttack >= 14"',
  'Combat Patrol':
    'Type=General,Fighter ' +
    'Require=' +
      '"features.Combat Reflexes",' +
      'features.Mobility,' +
      '"baseAttack >= 5"',
  'Cooperative Crafting':
    'Type=General ' +
    'Require="Sum \'skills.Craft\' > 0","sumItemCreationFeats > 0"',
  'Cosmopolitan':'Type=General',
  'Covering Defense':
    'Type=General,Fighter ' +
    'Require="features.Shield Focus","baseAttack >= 6" ' +
    'Imply="shield =~ \'Light|Heavy|Tower\'"',
  'Crippling Critical':
    'Type=General,Fighter ' +
    'Require="features.Critical Focus","baseAttack >= 13"',
  'Crossbow Mastery':
    'Type=General,Fighter ' +
    'Require=' +
      '"dexterity >= 15",' +
      '"features.Point-Blank Shot",' +
      '"Sum \'features.Rapid Reload\' > 0",' +
      '"features.Rapid Shot"',
  'Dastardly Finish':'Type=General,Fighter Require="sneakAttack >= 5"',
  'Dazing Assault':
    'Type=General,Fighter ' +
    'Require="strength >= 13","features.Power Attack","baseAttack >= 11"',
  'Deep Drinker':
    'Type=General ' +
    'Require="constitution >= 13","levels.Monk >= 11","features.Drunken Ki"',
  'Deepsight':'Type=General Require="features.Darkvision"',
  'Disarming Strike':
    'Type=General,Fighter ' +
    'Require=' +
      '"intelligence >= 13",' +
      '"features.Combat Expertise",' +
      '"features.Improved Disarm",' +
      '"baseAttack >= 9"',
  'Disrupting Shot':
    'Type=General,Fighter ' +
    'Require=' +
      '"dexterity >= 13",' +
      '"features.Point-Blank Shot",' +
      '"levels.Fighter >= 6"',
  "Diviner's Delving":
    'Type=General Require="features.Spell Focus (Divination)"',
  'Eagle Eyes':'Type=General Require="wisdom >= 13","features.Keen Senses"',
  'Eclectic':'Type=General Require="race =~ \'Human\'"',
  'Eldritch Claws':
    'Type=General,Fighter ' +
    'Require=' +
      '"strength >= 15",' +
      '"weapons.Bite || weapons.Claws",' +
      '"baseAttack >= 6"',
  'Elemental Fist':
    'Type=General,Fighter ' +
    'Require=' +
      '"constitution >= 13",' +
      '"wisdom >= 13",' +
      '"features.Improved Unarmed Strike",' +
      '"baseAttack >= 8"',
  'Elemental Focus (Acid)':'Type=General Imply="casterLevel >= 1"',
  'Elemental Focus (Cold)':'Type=General Imply="casterLevel >= 1"',
  'Elemental Focus (Electricity)':'Type=General Imply="casterLevel >= 1"',
  'Elemental Focus (Fire)':'Type=General Imply="casterLevel >= 1"',
  'Greater Elemental Focus (Acid)':
    'Type=General ' +
    'Require="features.Elemental Focus (Acid)" ' +
    'Imply="casterLevel >= 1"',
  'Greater Elemental Focus (Cold)':
    'Type=General ' +
    'Require="features.Elemental Focus (Cold)" ' +
    'Imply="casterLevel >= 1"',
  'Greater Elemental Focus (Electricity)':
    'Type=General ' +
    'Require="features.Elemental Focus (Electricity)" ' +
    'Imply="casterLevel >= 1"',
  'Greater Elemental Focus (Fire)':
    'Type=General ' +
    'Require="features.Elemental Focus (Fire)" ' +
    'Imply="casterLevel >= 1"',
  'Elven Accuracy':
    'Type=General,Fighter ' +
    // Allow Elf subraces; disallow Half-Elf
    'Require="race =~ \'^Elf| Elf\'"',
  'Enforcer':'Type=General,Fighter Require=skills.Intimidate',
  'Expanded Arcana':'Type=General Require="casterLevel >= 1"',
  'Extra Bombs':'Type=General Require=features.Bomb',
  'Extra Discovery':'Type=General Require=features.Discovery',
  'Extra Hex':'Type=General Require=features.Hex',
  'Extra Rage Power':'Type=General Require="features.Rage Powers"',
  'Extra Revelation':'Type=General Require=features.Revelation',
  'Extra Rogue Talent':'Type=General Require="features.Rogue Talents"',
  'Fast Drinker':
    'Type=General Require="constitution >= 18","features.Drunken Ki"',
  'Fast Healer':
    'Type=General ' +
    'Require="constitution >= 13",features.Diehard,features.Endurance',
  'Favored Defense':'Type=General Require="features.Favored Enemy"',
  'Fight On':
    'Type=General Require="constitution >= 13","race =~ \'Dwarf|Orc\'"',
  // From Bestiary; needed for Eagle Totem
  'Flyby Attack':'Type=General Require=skills.Fly',
  'Focused Shot':
    'Type=General,Fighter ' +
    'Require=' +
      '"intelligence >= 13",' +
      '"features.Point-Blank Shot",' +
      '"features.Precise Shot"',
  'Following Step':
    'Type=General,Fighter Require="dexterity >= 13","features.Step Up"',
  'Step Up And Strike':
    'Type=General,Fighter ' +
    'Require=' +
      '"dexterity >= 13",' +
      '"features.Following Step",' +
      '"features.Step Up",' +
      '"baseAttack >= 6"',
  'Furious Focus':
    'Type=General,Fighter ' +
    'Require="strength >= 13","features.Power Attack","baseAttack >= 1"',
  'Dreadful Carnage':
    'Type=General,Fighter ' +
    'Require=' +
      '"strength >= 15",' +
      '"features.Power Attack",' +
      '"features.Furious Focus",' +
      '"baseAttack >= 11"',
  'Gang Up':
    'Type=General,Fighter ' +
    'Require="intelligence >= 13","features.Combat Expertise"',
  'Team Up':
    'Type=General,Fighter ' +
    'Require=' +
      '"intelligence >= 13",' +
      '"features.Combat Expertise",' +
      '"features.Gang Up",' +
      '"baseAttack >= 6"',
  'Gnome Trickster':
    'Type=General ' +
    'Require="charisma >= 13","race =~ \'Gnome\'","features.Gnome Magic"',
  'Go Unnoticed':'Type=General Require="dexterity >= 13",features.Small',
  'Groundling':
    'Type=General ' +
    'Require="charisma >= 13","race =~ \'Gnome\'","features.Gnome Magic"',
  'Heroic Defiance':
    'Type=General ' +
    'Require=features.Diehard,features.Endurance,"save.Fortitude >= 8"',
  'Heroic Recovery':
    'Type=General ' +
    'Require=features.Diehard,features.Endurance,"save.Fortitude >= 4"',
  'Improved Blind-Fight':
    'Type=General,Fighter ' +
     'Require="skills.Perception >= 10",features.Blind-Fight',
  'Greater Blind-Fight':
    'Type=General,Fighter ' +
    'Require="skills.Perception >= 15","features.Improved Blind-Fight"',
  'Improved Dirty Trick':
    'Type=General,Fighter ' +
    'Require="intelligence >= 13","features.Combat Expertise"',
  'Greater Dirty Trick':
    'Type=General,Fighter ' +
    'Require=' +
      '"intelligence >= 13",' +
      '"features.Combat Expertise",' +
      '"features.Improved Dirty Trick",' +
      '"baseAttack >= 6"',
  'Improved Drag':
    'Type=General,Fighter ' +
    'Require="strength >= 13","features.Power Attack","baseAttack >= 1"',
  'Greater Drag':
    'Type=General,Fighter ' +
    'Require=' +
      '"strength >= 13",' +
      '"features.Improved Drag",' +
      '"features.Power Attack",' +
      '"baseAttack >= 6"',
  'Improved Reposition':
    'Type=General,Fighter ' +
    'Require="intelligence >= 13","features.Combat Expertise"',
  'Greater Reposition':
    'Type=General,Fighter ' +
    'Require=' +
      '"intelligence >= 13","features.Improved Reposition","baseAttack >= 6"',
  'Improved Share Spells':
    'Type=General ' +
    'Require=' +
      '"skills.Spellcraft >= 10",' +
      '"features.Animal Companion || features.Familiar" ' +
    'Imply="casterLevel >= 1"',
  'Improved Steal':
    'Type=General,Fighter ' +
    'Require="intelligence >= 13","features.Combat Expertise"',
  'Greater Steal':
    'Type=General,Fighter ' +
    'Require=' +
      '"intelligence >= 13",' +
      '"features.Combat Expertise",' +
      '"features.Improved Steal",' +
      '"baseAttack >= 6"',
  'Improved Stonecunning':
    'Type=General ' +
    'Require="wisdom >= 13","race =~ \'Dwarf\'",features.Stonecunning',
  'Stone Sense':
    'Type=General ' +
    'Require="features.Improved Stonecunning","skills.Perception >= 10"',
  'Ironguts':
    'Type=General Require="constitution >= 13","race =~ \'Dwarf|Orc\'"',
  'Ironhide':
    'Type=General Require="constitution >= 13","race =~ \'Dwarf|Orc\'"',
  'Keen Scent':'Type=General Require="wisdom >= 13","race =~ \'Orc\'"',
  'Smell Fear':'Type=General Require="features.Keen Scent","race =~ \'Orc\'"',
  'Ki Throw':
    'Type=General,Fighter ' +
    'Require="features.Improved Trip","features.Improved Unarmed Strike"',
  'Improved Ki Throw':
    'Type=General,Fighter ' +
    'Require="features.Improved Bull Rush","features.Ki Throw"',
  'Leaf Singer':
    'Type=General ' +
    'Require="charisma >= 13","features.Bardic Performance","race =~ \'Elf\'"',
  'Light Step':
    'Type=General ' +
    'Require=' +
      '"features.Acrobatic Steps",' +
      '"features.Nimble Moves",' +
      // Allow Elf subraces; disallow Half-Elf
      '"race =~ \'^Elf| Elf\'"',
  'Lingering Performance':'Type=General Require="features.Bardic Performance"',
  'Low Profile':'Type=General,Fighter Require="dexterity >= 13",features.Small',
  'Lucky Halfling':'Type=General Require="race =~ \'Halfling\'"',
  'Master Alchemist':'Type=General Require="skills.Craft (Alchemy) >= 5"',
  'Minor Spell Expertise':'Type=General Require="maxSpellLevel >= 4"',
  'Major Spell Expertise':
    'Type=General ' +
    'Require=' +
      '"features.Minor Spell Expertise",' +
      '"maxSpellLevel >= 9"',
  'Missile Shield':
    'Type=General,Fighter ' +
    'Require="dexterity >= 13","features.Shield Focus" ' +
    'Imply="shield =~ \'Light|Heavy|Tower\'"',
  'Ray Shield':
    'Type=General,Fighter ' +
    'Require="dexterity >= 15","features.Missile Shield",features.Spellbreaker',
  'Mounted Shield':
    'Type=General,Fighter ' +
    'Require="features.Mounted Combat","features.Shield Focus" ' +
    'Imply="shield != \'None\'"',
  'Parry Spell':
    'Type=General ' +
    'Require="skills.Spellcraft >= 15","features.Improved Counterspell" ' +
    'Imply="casterLevel >= 1"',
  'Parting Shot':
    'Type=General,Fighter ' +
    'Require=' +
      '"dexterity >= 13",' +
      'features.Dodge,' +
      'features.Mobility,' +
      '"features.Point-Blank Shot",' +
      '"features.Shot On The Run",' +
      '"baseAttack >= 6"',
  'Pass For Human':
    'Type=General ' +
    'Require="race =~ \'Half-Elf|Half-Orc\' || features.Childlike"',
  'Perfect Strike':
    'Type=General,Fighter ' +
    'Require=' +
      '"dexterity >= 13",' +
      '"wisdom >= 13",' +
      '"features.Improved Unarmed Strike",' +
      '"baseAttack >= 8"',
  'Point-Blank Master':
    'Type=General,Fighter Require="rangedWeaponSpecialization > 0"',
  'Practiced Tactician':'Type=General Require=features.Tactician',
  'Preferred Spell':
    'Type=General ' +
    'Require="skills.Spellcraft >= 5","features.Heighten Spell" ' +
    'Imply="casterLevel >= 1"',
  'Punishing Kick':
    'Type=General,Fighter ' +
    'Require=' +
      '"constitution >= 13",' +
      '"wisdom >= 13",' +
      '"features.Improved Unarmed Strike",' +
      '"baseAttack >= 8"',
  'Pushing Assault':
    'Type=General,Fighter ' +
    'Require="strength >= 15","features.Power Attack","baseAttack >= 1"',
  'Racial Heritage':'Type=General Require="race =~ \'Human\'"',
  'Raging Vitality':'Type=General Require="constitution >= 15",features.Rage',
  'Razortusk':'Type=General Require="race == \'Half-Orc\'"',
  'Rending Claws':
    'Type=General,Fighter ' +
    'Require="strength >= 13",weapons.Claws,"baseAttack >= 6"',
  'Repositioning Strike':
    'Type=General,Fighter ' +
    'Require=' +
      '"intelligence >= 13",' +
      '"features.Combat Expertise",' +
      '"features.Improved Reposition",' +
      '"baseAttack >= 9"',
  'Saving Shield':
    'Type=General,Fighter ' +
    'Require="armorProficiency.Shield" ' +
    'Imply="shield =~ \'Light|Heavy|Tower\'"',
  'Second Chance':
    'Type=General,Fighter ' +
    'Require=' +
      '"intelligence >= 13",' +
      '"features.Combat Expertise",' +
      '"baseAttack >= 6"',
  'Improved Second Chance':
    'Type=General,Fighter ' +
    'Require=' +
      '"intelligence >= 13",' +
      '"features.Combat Expertise",' +
      '"features.Second Chance",' +
      '"baseAttack >= 11"',
  'Shadow Strike':'Type=General,Fighter Require="baseAttack >= 1"',
  'Shared Insight':'Type=General Require="wisdom >= 13","race == \'Half-Elf\'"',
  'Sharp Senses':'Type=General Require="features.Keen Senses"',
  'Shield Of Swings':
    'Type=General,Fighter ' +
    'Require="strength >= 13","features.Power Attack","baseAttack >= 1"',
  'Shield Specialization (Buckler)':
    'Type=General,Fighter ' +
    'Require=' +
      '"armorProficiency.Shield",' +
      '"features.Shield Focus",' +
      '"levels.Fighter >= 4"',
  'Shield Specialization (Heavy)':
    'Type=General,Fighter ' +
    'Require=' +
      '"armorProficiency.Shield",' +
      '"features.Shield Focus",' +
      '"levels.Fighter >= 4"',
  'Shield Specialization (Light)':
    'Type=General,Fighter ' +
    'Require=' +
      '"armorProficiency.Shield",' +
      '"features.Shield Focus",' +
      '"levels.Fighter >= 4"',
  'Shield Specialization (Tower)':
    'Type=General,Fighter ' +
    'Require=' +
      '"armorProficiency.Tower Shield",' +
      '"features.Shield Focus",' +
      '"levels.Fighter >= 4"',
  'Greater Shield Specialization (Buckler)':
    'Type=General,Fighter ' +
    'Require=' +
      '"armorProficiency.Shield",' +
      '"features.Greater Shield Focus",' +
      '"features.Shield Specialization (Buckler)",' +
      '"levels.Fighter >= 12"',
  'Greater Shield Specialization (Heavy)':
    'Type=General,Fighter ' +
    'Require=' +
      '"armorProficiency.Shield",' +
      '"features.Greater Shield Focus",' +
      '"features.Shield Specialization (Heavy)",' +
      '"levels.Fighter >= 12"',
  'Greater Shield Specialization (Light)':
    'Type=General,Fighter ' +
    'Require=' +
      '"armorProficiency.Shield",' +
      '"features.Greater Shield Focus",' +
      '"features.Shield Specialization (Light)",' +
      '"levels.Fighter >= 12"',
  'Greater Shield Specialization (Tower)':
    'Type=General,Fighter ' +
    'Require=' +
      '"armorProficiency.Tower Shield",' +
      '"features.Greater Shield Focus",' +
      '"features.Shield Specialization (Tower)",' +
      '"levels.Fighter >= 12"',
  'Sidestep':
    'Type=General,Fighter ' +
    'Require="dexterity >= 13",features.Dodge,features.Mobility',
  'Improved Sidestep':
    'Type=General,Fighter ' +
    'Require=' +
      '"dexterity >= 15",' +
      'features.Dodge,' +
      'features.Mobility,' +
      'features.Sidestep',
  'Smash':
    'Type=General,Fighter ' +
    'Require="features.Power Attack","race == \'Half-Orc\'"',
  'Sociable':'Type=General Require="charisma >= 13","race == \'Half-Elf\'"',
  'Spell Perfection':
    'Type=General ' +
    'Require="skills.Spellcraft >= 15","sumMetamagicFeats >= 3"' +
    'Imply="casterLevel >= 1"',
  'Spider Step':
    'Type=General ' +
    'Require="skills.Acrobatics >= 6","skills.Climb >= 6","levels.Monk >= 6"',
  'Cloud Step':
    'Type=General Require="features.Spider Step","levels.Monk >= 12"',
  'Stabbing Shot':
    'Type=General,Fighter Require="features.Rapid Shot","race == \'Elf\'"',
  'Steel Soul':'Type=General Require="race =~ \'Dwarf\'",features.Hardy',
  'Stone-Faced':'Type=General Require="race =~ \'Dwarf\'"',
  'Stone Singer':
    'Type=General ' +
    'Require=' +
      '"charisma >= 13",' +
      '"features.Bardic Performance",' +
      '"race =~ \'Dwarf\'"',
  'Stunning Assault':
    'Type=General,Fighter ' +
    'Require="strength >= 13","features.Power Attack","baseAttack >= 16"',
  "Summoner's Call":'Type=General Require=features.Eidolon',
  'Sundering Strike':
    'Type=General,Fighter ' +
    'Require=' +
      '"strength >= 13",' +
      '"features.Improved Sunder",' +
      '"features.Power Attack",' +
      '"baseAttack >= 9"',
  'Swift Aid':
    'Type=General,Fighter ' +
    'Require=' +
      '"intelligence >= 13",' +
      '"features.Combat Expertise",' +
      '"baseAttack >= 6"',
  'Taunt':'Type=General Require="charisma >= 13",features.Small',
  'Teleport Tactician':
    'Type=General,Fighter ' +
    'Require=' +
      '"features.Combat Reflexes",' +
      'features.Disruptive,' +
      'features.Spellbreaker',
  'Tenacious Transmutation':
    'Type=General ' +
    'Require="features.Spell Focus (Transmutation)" ' +
    'Imply="casterLevel >= 1"',
  'Touch Of Serenity':
    'Type=General,Fighter ' +
    'Require=' +
      '"wisdom >= 18",' +
      '"features.Improved Unarmed Strike",' +
      '"baseAttack >= 8"',
  'Trick Riding':
    'Type=General,Fighter Require="skills.Ride >= 9","features.Mounted Combat"',
  'Mounted Skirmisher':
    'Type=General,Fighter ' +
    'Require=' +
      '"skills.Ride >= 14",' +
      '"features.Mounted Combat",' +
      '"features.Trick Riding"',
  'Tripping Strike':
    'Type=General,Fighter ' +
    'Require=' +
      '"intelligence >= 13",' +
      '"features.Combat Expertise",' +
      '"features.Improved Trip",' +
      '"baseAttack >= 9"',
  'Under And Over':
    'Type=General,Fighter Require="features.Agile Maneuvers",features.Small',
  'Underfoot':
    'Type=General,Fighter ' +
    'Require=features.Dodge,features.Mobility,features.Small',
  'Vermin Heart':'Type=General Require="features.Wild Empathy"',
  'War Singer':
    'Type=General ' +
    'Require="charisma >= 13","features.Bardic Performance","race =~ \'Orc\'"',
  'Well-Prepared':'Type=General Require="race =~ \'Halfling\'"',
  'Bouncing Spell':'Type=Metamagic,Wizard Imply="casterLevel >= 1"',
  'Dazing Spell':'Type=Metamagic,Wizard Imply="casterLevel >= 1"',
  'Disruptive Spell':'Type=Metamagic,Wizard Imply="casterLevel >= 1"',
  'Ectoplasmic Spell':'Type=Metamagic,Wizard Imply="casterLevel >= 1"',
  'Elemental Spell (Acid)':'Type=Metamagic,Wizard Imply="casterLevel >= 1"',
  'Elemental Spell (Cold)':'Type=Metamagic,Wizard Imply="casterLevel >= 1"',
  'Elemental Spell (Electricity)':
    'Type=Metamagic,Wizard Imply="casterLevel >= 1"',
  'Elemental Spell (Fire)':'Type=Metamagic,Wizard Imply="casterLevel >= 1"',
  'Focused Spell':'Type=Metamagic,Wizard Imply="casterLevel >= 1"',
  'Intensified Spell':'Type=Metamagic,Wizard Imply="casterLevel >= 1"',
  'Lingering Spell':'Type=Metamagic,Wizard Imply="casterLevel >= 1"',
  'Merciful Spell':'Type=Metamagic,Wizard Imply="casterLevel >= 1"',
  'Persistent Spell':'Type=Metamagic,Wizard Imply="casterLevel >= 1"',
  'Reach Spell':'Type=Metamagic,Wizard Imply="casterLevel >= 1"',
  'Selective Spell':
    'Type=Metamagic,Wizard ' +
    'Require="skills.Spellcraft >= 10" ' +
    'Imply="casterLevel >= 1"',
  'Sickening Spell':'Type=Metamagic,Wizard Imply="casterLevel >= 1"',
  'Thundering Spell':'Type=Metamagic,Wizard Imply="casterLevel >= 1"',
  'Allied Spellcaster':'Type=Teamwork Require="casterLevel >= 1"',
  'Coordinated Defense':'Type=Teamwork,Fighter',
  'Coordinated Maneuvers':'Type=Teamwork,Fighter',
  'Duck And Cover':'Type=Teamwork',
  'Lookout':'Type=Teamwork,Fighter',
  'Outflank':'Type=Teamwork,Fighter Require="baseAttack >= 4"',
  'Paired Opportunists':'Type=Teamwork,Fighter',
  'Precise Strike':
    'Type=Teamwork,Fighter Require="dexterity >= 13","baseAttack >= 1"',
  'Shield Wall':'Type=Teamwork,Fighter Require="armorProficiency.Shield"',
  'Shielded Caster':'Type=Teamwork Imply="casterLevel >= 1"',
  'Swap Places':'Type=Teamwork,Fighter'
};
PFAPG.FEATURES = {

  // Race

  // Dwarf
  'Ancient Enmity':'Section=combat Note="+1 attack vs. elves"',
  'Craftsman':
    'Section=skill ' +
    'Note="+2 Craft and Profession to create metal and stone objects"',
  'Deep Warrior':
    'Section=combat Note="+2 Armor Class and grapple CMB vs. aberrations"',
  'Lorekeeper (Dwarf)':
    'Section=skill ' +
    'Note="+2 Knowledge (History) (dwarves and dwarven enemies); may use untrained"',
  'Magic Resistant':
    'Section=magic,save ' +
    'Note=' +
      '"-2 arcane spell concentration",' +
      '"SR %{level+5}"',
  'Relentless':
    'Section=combat ' +
    'Note="+2 CMB to bull rush and overrun when standing on ground"',
  'Stonesinger':
    'Section=magic Note="+1 caster level on earth and stone spells"',
  'Stubborn':
    'Section=save ' +
    'Note="+2 Will vs. charm and compulsion; may retry save 1 rd after failing"',

  // Elf
  'Desert Runner':
    'Section=save ' +
    'Note="+4 Constitution and Fortitude vs. fatigue, exhaustion, and effects from running, forced marches, starvation, thirst, and hot and cold environments"',
  'Dreamspeaker':
    'Section=magic,magic ' +
    'Note=' +
      '"+1 Spell DC (Divination)",' +
      '"+1 <i>Sleep</i> DC%{charisma>=15 ? \'/May cast <i>Dream</i> 1/dy\' : \'\'}" ' +
    'Spells="Dream" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=level',
  'Eternal Grudge':'Section=combat Note="+1 attack vs. dwarves and orcs"',
  'Lightbringer':
    'Section=magic,save ' +
    'Note=' +
      '"+1 caster level on light-based spells and abilities%{intelligence>=10 ? \'/May cast <i>Light</i> at will</i>\' : \'\'}",' +
      '"Immune to light-based blindness and dazzle" ' +
    'Spells="Light" ' +
    'SpellAbility=Intelligence ' +
    'SpellLevel=level',
  'Silent Hunter':
    'Section=skill ' +
    'Note="Reduces moving Stealth penalty by 5/May use -20 Stealth while running"',
  'Spirit Of The Waters':
    'Section=feature,skill,skill ' +
    'Note=' +
      '"Weapon Proficiency (Longspear/Net/Trident)",' +
      '"+4 Swim",' +
      '"May take 10 while swimming/May learn Aquan"',
  'Woodcraft':
    'Section=skill,skill ' +
    'Note=' +
      '"+1 Knowledge (Nature)/+1 Survival",' +
      '"+1 Knowledge (Nature) (forests)/+1 Survival (forests)"',

  // Gnome
  'Academician':'Section=skill Note="+2 choice of Knowledge"',
  'Eternal Hope':
    'Section=feature,save ' +
    'Note=' +
      '"May reroll 1 on d20 1/dy",' +
      '"+2 vs. fear and despair"',
  'Gift Of Tongues':
    'Section=skill Note="+1 Bluff/+1 Diplomacy/+%1 Language Count"',
  'Magical Linguist':
    'Section=magic,save ' +
    'Note=' +
      '"+1 save DC on language-dependent and magical writing spells%{charisma>=11 ? \'/May cast <i>Arcane Mark</i>, <i>Comprehend Languages</i>, <i>Message</i>, and <i>Read Magic</i> 1/dy\' : \'\'}",' +
      '"+2 vs. language-dependent and magical writing spells" ' +
    'Spells="Arcane Mark","Comprehend Languages","Message","Read Magic" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=level',
  'Master Tinker':
    'Section=combat,skill ' +
    'Note=' +
      '"Proficient with any self-made weapon",' +
      '"+1 Disable Device/+1 Knowledge (Engineering)"',
  'Pyromaniac':
    'Section=combat,magic ' +
    'Note=' +
      '"+1 alchemist level for bomb fire damage",' +
      '"+1 caster level on fire and flame spells%{charisma>=11 ? \'/May cast <i>Dancing Lights</i>, <i>Flare</i>, <i>Prestidigitation</i>, and <i>Produce Flame</i> 1/dy\' : \'\'}" ' +
    'Spells="Dancing Lights","Flare","Prestidigitation","Produce Flame" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=level',
  'Warden Of Nature':
    'Section=combat ' +
    'Note="+2 Armor Class and +1 attack vs. aberrations, oozes, and vermin"',

  // Half-Elf
  'Ancestral Arms':
    'Section=feature ' +
    'Note="+1 General Feat (Exotic Weapon Proficiency or Martial Weapon Proficiency)"',
  'Arcane Training':
    'Section=feature,magic ' +
    'Note=' +
      '"Favored class must include arcane spellcasting",' +
      '"+1 caster level on favored class spell trigger and completion items"',
  'Dual Minded':'Section=save Note="+2 Will"',
  'Integrated':'Section=skill Note="+1 Bluff/+1 Disguise/+1 Knowledge (Local)"',
  'Sociable (Half-Elf)':
    'Section=skill ' +
    'Note="May retry Diplomacy to change attitude after failing by 5 or more"',
  'Water Child':
      'Section=skill,skill ' +
      'Note=' +
        '"+4 Swim",' +
        '"May take 10 while swimming/May learn Aquan"',

  // Half-Orc
  'Beastmaster':
    'Section=feature,skill ' +
    'Note=' +
      '"Weapon Familiarity (Net/Whip)",' +
      '"+2 Handle Animal"',
  'Bestial':'Section=skill Note="+2 Perception"',
  'Cavewight':
    'Section=skill ' +
    'Note="+1 Knowledge (Dungeoneering) (underground)/+1 Survival (underground)"',
  'Chain Fighter':
    'Section=feature ' +
    'Note="Weapon Proficiency (Flail/Heavy Flail)/Weapon Familiarity (Dire Flail/Spiked Chain)"',
  'Gatecrasher':
    'Section=combat Note="+2 Strength checks to break objects/+2 Sunder CMB"',
  'Plagueborn':
    'Section=save ' +
    'Note="+2 vs. disease, ingested poison, nauseated, and sickened"',
  'Rock Climber':'Section=skill Note="+1 Acrobatics/+1 Climb"',
  'Sacred Tattoo':'Section=save Note="+1 Fortitude/+1 Reflex/+1 Will"',
  'Scavenger':
    'Section=skill,skill ' +
    'Note=' +
      '"+2 Appraise",' +
      '"+2 Perception (find hidden objects, note spoiled food, identify poison by taste)"',
  'Toothy':'Section=combat Note="Bite inflicts 1d4 HP piercing"',

  // Halfling
  'Craven':
    'Section=ability,combat,combat,save ' +
    'Note=' +
      '"+10 Speed when fearful",' +
      '"+1 Initiative",' +
      '"+1 attack when flanking/+1 Armor Class when fearful",' +
      '"-2 vs. fear/No morale bonus on fear saves"',
  'Low Blow':'Section=combat Note="+1 crit confirm on larger foe"',
  'Outrider':'Section=skill Note="+2 Handle Animal/+2 Ride"',
  'Practicality':
    'Section=save,skill,skill ' +
    'Note=' +
      '"+2 vs. illusions",' +
      '"+2 Sense Motive",' +
      '"+2 choice of Craft or Profession"',
  'Swift As Shadows':
    'Section=skill ' +
    'Note="Reduces penalty for moving Stealth by 5, sniping Stealth by 10"',
  'Underfoot (Halfling)':
    'Section=combat,save ' +
    'Note=' +
      '"+1 Armor Class vs. larger foes",' +
      '"+1 Reflex vs. trample"',
  'Wanderlust':
    'Section=magic,skill ' +
    'Note=' +
      '"+1 caster level on movement spells and abilities",' +
      '"+2 Knowledge (Geography)/+2 Survival"',
  'Warslinger':'Section=combat Note="May reload a sling as a free action"',

  // Human
  'Eye For Talent':
    'Section=companion,skill ' +
    'Note=' +
      '"Animal companion, bonded mount, cohort, or familiar gains +2 on choice of ability",' +
      '"+2 Sense Motive"',
  'Heart Of The Fields':
    'Section=save,skill ' +
    'Note=' +
      '"May ignore fatigued or exhausted effect 1/dy",' +
      '"+%{level//2} on choice of Craft or Profession"',
  'Heart Of The Streets':
    'Section=ability,combat,save ' +
    'Note=' +
      '"Crowds count as normal terrain",' +
      '"+1 Armor Class when adjacent to 2 allies",' +
      '"+1 Reflex when adjacent to 2 allies"',
  'Heart Of The Wilderness':
    'Section=combat,skill ' +
    'Note=' +
      '"+5 stabilization checks/Does not die until reduced to -%{constitution+level//2} hit points",' +
      '"+%V Survival"',

  // Class
  'Blindsight':Pathfinder.FEATURES.Blindsight,
  'Scent':'Section=skill Note="Can detect creatures via smell"',

  // Alchemist
  'Alchemy':
    'Section=magic,skill,skill ' +
    'Note=' +
      '"Can use a 1 min process detailed in a formula book to infuse an extract that lasts for 1 day and duplicates spell effects on self when consumed",' +
      '"+%V Craft (Alchemy)",' +
      '"Can use Craft (Alchemy) to identify potions"',
  'Bomb':
    'Section=combat ' +
    'Note="Can create bombs that inflict %{bombDamageDice}+%{intelligenceModifier} HP fire on a hit, plus %{effectiveAlchemistLevel+1)//2+intelligenceModifier} HP fire splash (save Reflex DC %{10+levels.Alchemist//2+intelligenceModifier} half), %V times per day"',
  'Brew Potion':Pathfinder.FEATURES['Brew Potion'],
  'Discovery':'Section=feature Note="%V selections"',
  'Grand Discovery':
    'Section=feature Note="1 selection/+2 Discovery selections"',
  'Instant Alchemy':
    'Section=combat,magic ' +
    'Note=' +
      '"Has increased Swift Alchemy effects",' +
      '"Has increased Swift Alchemy effects"',
  'Mutagen':
    'Section=magic ' +
    'Note="Can use a 1 hr process to create a dose of liquid that gives self a +%{magicNotes.trueMutagen?8:magicNotes.grandMutagen?6:magicNotes.greaterMutagen?4:2} natural armor bonus to Armor Class and a choice of: +4 Strength and -2 Intelligence; +4 Dexterity and -2 Wisdom; +4 Constitution and -2 Charisma%{magicNotes.greaterMutagen?\'; +6 to one physical ability score, +4 to a second, and -2 to each associated mental ability score\':\'\'}%{magicNotes.grandMutagen?(magicNotes.trueMutagen?\'; +8 to each physical ability score\':\'; +8, +6, and +4 distributed among physical ability scores\')+\' and -2 to each mental ability score\':\'\'}, for %{effectiveAlchemistLevel*(magicNotes.persistentMutagen?1:10)*(magicNotes.extendedMutagen?2:1)+(magicNotes.persistentMutagen?\' hr\':\' min\')}"',
  'Persistent Mutagen':'Section=magic Note="Has increased Mutagen effects"',
  'Poison Resistance':'Section=save Note="Has %V to poison"',
  'Poison Use':Pathfinder.FEATURES['Poison Use'],
  'Swift Alchemy':
    'Section=combat,magic ' +
    'Note=' +
      '"Can use a %{combatNotes.instantAlchemy?\'an immediate\':combatNotes.swiftPoisoning?\'a swift\':\'a move\'} action to apply poison to a weapon",' +
      '"Can create alchemical items %{magicNotes.instantAlchemy?\'as a full-rd action\':\'in half the normal time\'}"',
  'Swift Poisoning':'Section=combat Note="Has increased Swift Alchemy effects"',
  'Throw Anything (Alchemist)':
    'Section=combat,combat ' +
    'Note=' +
      '"Has the Throw Anything feature",' +
      '"Splash weapons inflict +%{intelligenceModifier} HP damage"',
  // Discoveries
  'Acid Bomb':
    'Section=combat ' +
    'Note="Can create bombs that inflict acid damage instead of fire; a direct hit inflicts an additional 1d6 HP acid in the next rd"',
  'Combine Extracts':
    'Section=magic ' +
    'Note="Can use a formula slot 2 levels higher than normal to combine two formulas into one extract"',
  'Concentrate Poison':
    'Section=feature ' +
    'Note="Can use a 1 min process to combine two poison doses; the result must be used within 1 hr and yields +50% frequency and a +2 save DC"',
  'Concussive Bomb':
    'Section=combat ' +
    'Note="Can create bombs that inflict %{(effectiveAlchemistLevel+1)//2}d4 HP sonic instead of fire; a direct hit also inflicts deafened for 1 min (save Fortitude DC %{10+levels.Alchemist//2+intelligenceModifier} negates)"',
  'Delayed Bomb':
    'Section=combat ' +
    'Note="Can configure bombs to explode after up to %{levels.Alchemist} rd; can have only 1 delayed bomb active at a time, and <i>Dispel Magic</i> or a successful DC %{10+levels.Alchemist+intelligenceModifier} Disable Device disables it"',
  'Dilution':
    'Section=magic ' +
    'Note="Can split a potion or elixir into 2 doses once per day; the process costs 1/4 of the potion\'s market value"',
  'Dispelling Bomb':
    'Section=magic ' +
    'Note="Can create bombs that inflict <i>Dispel Magic</i> effects on a hit instead of fire damage"',
  'Elixir Of Life':
    'Section=magic ' +
    'Note="Can use a 1 hr process and spend 25K GP to create an elixir that acts as <i>True Resurrection</i>, or as a readied self <i>Resurrection</i> for %{intelligenceModifier} days, once per day"',
  'Enhance Potion':
    'Section=magic ' +
    'Note="Can cause an imbibed potion to function at caster level %{levels.Alchemist} %{intelligenceModifier!=1?intelligenceModifier+\' times\':\'once\'} per day"',
  'Eternal Potion':
     'Section=magic ' +
     'Note="Can make the effects of an imbibed extended potion permanent; can have only 1 permanent potion active at a time"',
  'Explosive Bomb':
    'Section=combat ' +
    'Note="Direct hit with a bomb inflicts an additional 1d6 HP fire per rd until extinguished, and bomb splash extends to 10\'"',
  'Extend Potion':
     'Section=magic ' +
     'Note="Can double the duration of an imbibed potion %{intelligenceModifier!=1?intelligenceModifier+\' times\':\'once\'} per day"',
  'Fast Bombs':
    'Section=combat ' +
    'Note="Can use a full-attack action to throw multiple bombs per rd"',
  'Feral Mutagen':
    'Section=magic ' +
    'Note="Imbibing a mutagen gives 2 claw attacks that inflict 1d%{(size==\'Small\'?4:6)+(magicNotes.furiousMutagen?2:0)} HP each, 1 bite attack that inflicts 1d%{(size==\'Small\'?6:8)+(magicNotes.furiousMutagen?2:0)} HP, and +2 Intimidate"',
  'Force Bomb':
    'Section=combat ' +
    'Note="Can create bombs that inflict %{(effectiveAlchemistLevel+1)//2}d4 HP force instead of fire; a direct hit knocks prone (save Reflex DC %{10+levels.Alchemist//2+intelligenceModifier} negates)"',
  'Frost Bomb':
    'Section=combat ' +
    'Note="Can create bombs that inflict cold damage instead of fire; a direct hit inflicts staggered (save Fortitude DC %{10+levels.Alchemist//2+intelligenceModifier} negates)"',
  'Grand Mutagen':'Section=magic Note="Has increased Mutagen effects"',
  'Greater Mutagen':'Section=magic Note="Has increased Mutagen effects"',
  'Inferno Bomb':
    'Section=combat ' +
    'Note="Can create bombs that obscure vision and inflict 6d6 HP fire in a double splash radius (save Reflex DC %{10+levels.Alchemist//2+intelligenceModifier} half) for %{levels.Alchemist} rd"',
  'Infuse Mutagen':
     'Section=magic ' +
     'Note="Can retain multiple mutagens; preparation of each additional mutagen costs 1,000 GP and inflicts -2 points of Intelligence damage"',
  'Infusion':
    'Section=magic ' +
    'Note="Created extracts persist when not held and can be used by others"',
  'Madness Bomb':
    'Section=combat ' +
    'Note="Can create bombs that inflict 2d6 HP less damage than normal but also inflict 1d4 points of Wisdom damage; repeated hits with Madness Bombs in a 24 hr period cumulatively reduce the Wisdom damage by 1 for each bomb after the first"',
  'Poison Bomb':
    'Section=combat ' +
    'Note="Can create bombs that kill creatures with up to 6 HD (save Fortitude DC %{10+levels.Alchemist//2+intelligenceModifier} for those with 4-6 HD inflicts 1d4 Constitution damage) and inflict 1d4 Constitution damage on those with more HD (save Fortitude DC %{10+levels.Alchemist//2+intelligenceModifier} half) in a double splash radius for %{levels.Alchemist} rd"',
  'Precise Bombs':
    'Section=combat ' +
    'Note="Can specify %{intelligenceModifier} squares in a bomb splash radius that are unaffected by it"',
  'Shock Bomb':
    'Section=combat ' +
    'Note="Can create bombs that inflict electricity damage instead of fire; a direct hit inflicts dazzled for 1d4 rd"',
  'Smoke Bomb':
    'Section=combat ' +
    'Note="Can create bombs that obscure vision in a double splash radius for %{levels.Alchemist} rd"',
  'Sticky Bomb':
    'Section=combat ' +
    'Note="Direct hits by bombs inflict splash damage 1 rd later"',
  'Sticky Poison':
    'Section=combat ' +
    'Note="Poison applied to a weapon remains effective for %{intelligenceModifier} strike%{intelligenceModifier!=1?\'s\':\'\'}"',
  'Stink Bomb':
    'Section=combat ' +
    'Note="Can create bombs that nauseate for 1d4+1 rd (save Fortitude DC %{10+levels.Alchemist//2+intelligenceModifier} negates) in a double splash radius for 1 rd"',
  // Grand Discoveries
  'Awakened Intellect':'Section=ability Note="+2 Intelligence"',
  'Eternal Youth':
    'Section=ability Note="Suffers no ability score penalties from age"',
  'Fast Healing':'Section=combat Note="Regains 5 hit points per rd"',
  "Philosopher's Stone":
    'Section=magic ' +
    'Note="Can use a 1 day process to create a stone that turns base metals into silver and gold and can be used for <i>True Resurrection</i> effects"',
  'Poison Touch':
    'Section=combat ' +
    'Note="Touch inflicts 1d3 Constitution damage per rd for 6 rd (save Fortitude DC %{10+levels.Alchemist//2+intelligenceModifier} negates; additional saves each rd end)"',
  'True Mutagen':'Section=magic Note="Has increased Mutagen effects"',

  // Cavalier
  'Banner':
    'Section=combat ' +
    'Note="R60\' Allies gain +%{1+bannerLevel//5} saves vs. fear and +%{bannerLevel//5} charge attacks when banner is visible"',
  'Bonus Feat (Cavalier)':'Section=feature Note="+%V Fighter Feats"',
  "Cavalier's Charge":
    'Section=combat ' +
    'Note="+4 mounted charge attack/Suffers no Armor Class penalty from making a mounted charge"',
  'Challenge':
    'Section=combat ' +
    'Note="Can target a chosen foe %{levels.Cavalier>3?(levels.Cavalier+2)//3+\' times\':\'once\'} per day, inflicting +%{levels.Cavalier} HP with melee attacks while suffering -2 Armor Class against other foes, until the chosen foe is unconscious or dead or combat ends"',
  'Demanding Challenge':
    'Section=combat ' +
    'Note="Challenged targets within threat range suffer -2 Armor Class vs. attacks by others"',
  'Expert Trainer':
    'Section=skill ' +
    'Note="+%{levels.Cavalier//2} Handle Animal with any mount/Can use Handle Animal with a +5 DC to teach any mount in 1/7 the normal time/Can use Handle Animal with a +2 DC per additional mount to train multiple mounts simultaneously"',
  'Greater Banner':
    'Section=combat ' +
    'Note="R60\' Allies gain +2 saves vs. charm and compulsion when banner is visible, and waving it gives allies an additional save vs. a spell or effect"',
  'Greater Tactician':
    'Section=combat,feature ' +
    'Note=' +
      '"Has increased Tactician effects",' +
      '"+1 Teamwork feat"',
  'Master Tactician':
    'Section=combat,feature ' +
    'Note=' +
      '"Has increased Tactician effects",' +
      '"+1 Teamwork feat"',
  'Mighty Charge':
    'Section=combat ' +
    'Note="Wielded weapons have a doubled critical threat range during a mounted charge/Can make a free Bull Rush, Disarm, Sunder, or Trip attempt without provoking an AOO after a successful mounted charge"',
  'Mount':'Section=companion,companion,skill ' +
    'Note=' +
      '"Has the Animal Companion feature with mount/Mount has the Light Armor Proficiency feature but not Share Spells",' +
      '"Death of mount requires 1 week before acquiring another, and Link, Evasion, Devotion, and Improved Evasion do not apply to the new mount until the next level of Cavalier",' +
      '"Suffers no Ride armor penalty with mount"',
  'Order':'Section=feature Note="1 selection"',
  'Tactician':
    'Section=combat,feature ' +
    'Note=' +
      '"R30\' Can use a %{combatNotes.greaterTactician?\'swift\':\'standard\'} action to share %{combatNotes.masterTactician?\'2 Teamwork feats\':\'a Teamwork feat\'} with allies for %{tacticianLevel//2+3} rd %{tacticianLevel>4||combatNotes.practicedTactician?1+tacticianLevel//5+(combatNotes.practicedTactician||0)+\' times\':\'once\'} per day",' +
      '"+1 Teamwork feat"',
  'Supreme Charge':
    'Section=combat ' +
    'Note="Mounted charge inflicts x2 damage, or x3 with a lance/Critical hits from a mounted charge inflict stunned (save Will DC %{baseAttack+10} inflicts staggered) for 1d4 rd"',
  // Order of the Cockatrice
  'Braggart':
    'Section=combat,combat ' +
    'Note=' +
      '"Has the Dazzling Display feature",' +
      '"+2 attacks vs. demoralized targets/Can use Dazzling Display when unarmed"',
  'Moment Of Triumph':
    'Section=combat ' +
    'Note="Can automatically confirm critical hits and gain +%{charismaModifier} on ability checks, attacks, damage, saves, skill checks, and Armor Class for 1 rd once per day"',
  'Order Of The Cockatrice':
    'Section=combat,feature,skill ' +
    'Note=' +
      '"Inflicts +%{levels.Cavalier//4+1} HP on a Challenge target when no others threaten it/Has a +%{charismaModifier} DC vs. attempts to demoralize via Intimidate",' +
      '"Must put own interests above others\'",' +
      '"Appraise and Perform are class skills"',
  'Steal Glory':
    'Section=combat ' +
    'Note="Can make an AOO against a threatened target when an ally scores a critical hit on it"',
  // Order of the Dragon
  'Act As One':
    'Section=combat ' +
    'Note="R30\' Can use a standard action to give self and allies an immediate move, +2 melee attack, and a +2 dodge bonus to Armor Class for 1 rd, once per combat"',
  'Aid Allies (Cavalier)':
    'Section=combat ' +
    'Note="Using aid another gives the ally +%{(levels.Cavalier+4)//6+2} to its Armor Class, attack, save, or skill check"',
  'Order Of The Dragon':
    'Section=combat,feature,skill,skill ' +
    'Note=' +
      '"Allies gain +%{levels.Cavalier//4+1} attacks on a Challenge target within self threat range",' +
      '"Must protect allies from harm and defend their honor",' +
      '"Perception and Survival are class skill",' +
      '"+%{levels.Cavalier//2>?1} Survival to provide shelter or gather food and water for allies"',
  'Strategy':
    'Section=combat ' +
    'Note="R30\' Can give each ally +2 Armor Class for 1 rd, +2 attacks for 1 rd, or an immediate move action, once per combat"',
  // Order of the Lion
  'For The King':
    'Section=combat ' +
    'Note="R30\' Can use a swift action to give allies +%{charismaModifier} attacks and damage for 1 rd once per combat"',
  "Lion's Call":
    'Section=combat ' +
    'Note="R60\' Can use a standard action to make a speech that gives allies +%{charismaModifier} saves vs. fear for %{levels.Cavalier} rd, +1 attacks for %{levels.Cavalier} rd, and an immediate save vs. an existing frightened or panicked condition"',
  'Order Of The Lion':
    'Section=combat,feature,skill,skill ' +
    'Note=' +
      '"+%{levels.Cavalier//4+1} dodge bonus to Armor Class vs. a Challenge target",' +
      '"Must defend, obey, and advance the interests of the sovereign",' +
      '"Knowledge (Local) and Knowledge (Nobility) are class skills",' +
      '"%{$\'skills.Knowledge (Nobility)\'?\'+\'+(levels.Cavalier//2>?1)+\' Knowledge (Nobility) regarding sovereign\':\'Can use Knowledge (Nobility) untrained\'}"',
  'Shield Of The Liege':
    'Section=combat ' +
    'Note="Adjacent allies gain a +2 shield bonus to Armor Class/Can redirect to self an attack on an adjacent ally by a foe within reach"',
  // Order of the Shield
  'Order Of The Shield':
    'Section=combat,feature,skill,skill ' +
    'Note=' +
      '"+%{levels.Cavalier//4+1} attacks vs. a Challenge target for 1 min if the target attacks another",' +
      '"Must defend the lives and prosperity of common folk",' +
      '"Heal and Knowledge (Local) are class skills",' +
      '"+%{levels.Cavalier//2>?1} Heal when used on others"',
  'Protect The Meek':
    'Section=combat ' +
    'Note="Can use an immediate action to move and attack, suffering staggered for 1 rd afterward"',
  'Resolute':
    'Section=combat ' +
    'Note="Can convert %{(levels.Cavalier+2)//4} HP of damage suffered per attack to nonlethal when wearing heavy armor"',
  'Stem The Tide':
    'Section=combat,combat ' +
    'Note=' +
      '"Has the Stand Still feature",' +
      '"Can use Stand Still to halt a foe using an attack instead of a maneuver"',
  // Order of the Star
  'Calling':
    'Section=feature,magic ' +
    'Note=' +
      '"Can gain +%{charismaModifier} on a choice of ability check, attack, save, or skill check within 1 min once per choice per day",' +
      '"+%1 %V level"',
  'For The Faith':
    'Section=combat ' +
    'Note="R30\' Can give self +%{charismaModifier>?1} attacks and give allies of the same faith +%{charismaModifier//2>?1} attacks for 1 rd %{levels.Cavalier>11?levels.Cavalier//4-1+\' times\':\'once\'} per day"',
  'Order Of The Star':
    'Section=feature,save,skill,skill ' +
    'Note=' +
      '"Must protect and serve a faith and its members",' +
      '"+%{levels.Cavalier//4+1} saves while threatening a Challenge target",' +
      '"Heal and Knowledge (Religion) are class skills",' +
      '"%{$\'skills.Knowledge (Religion)\'?\'+\'+(levels.Cavalier//2>?1)+\' Knowledge (Religion) regarding own faith\':\'Can use Knowledge (Religion) untrained\'}"',
  'Retribution':
    'Section=combat ' +
    'Note="Can make a +2 AOO against an adjacent foe who strikes self or an ally of the same faith once per rd; a critical hit by that foe also allows treating it as a Challenge target"',
  // Order of the Sword
  'By My Honor':
     'Section=save ' +
     'Note="Gains +2 on a chosen save as long as a chosen alignment component remains unchanged"',
  "Knight's Challenge":
    'Section=combat ' +
    'Note="Can make an additional Challenge with +%{charismaModifier} attacks and damage and +4 to confirm critical hits once per day"',
  'Mounted Mastery':
    'Section=combat,feature,skill ' +
    'Note=' +
      '"+4 Armor Class vs. attacks set against a mounted charge/Mounted charge inflicts +%{((animalCompanionStats.Str||10)-10)//2} HP",' +
      '"+1 Order Of The Sword feat",' +
      '"Suffers no Ride armor penalty"',
  'Order Of The Sword':
    'Section=combat,feature,skill,skill ' +
    'Note=' +
      '"+%{levels.Cavalier//4+1} mounted attacks vs. a Challenge target",' +
      '"Must show courage, mercy, charity, and honor",' +
      '"Knowledge (Nobility) and Knowledge (Religion) are class skills",' +
      '"+%{levels.Cavalier//2>?1} Sense Motive to oppose a Bluff"',

  // Inquisitor
  // Aligned Spells as Pathfinder
  'Bane':
    'Section=combat ' +
    'Note="Gives self +2 attack and +%{combatNotes.greaterBane?4:2}d6 HP damage vs. a chosen creature type with a chosen weapon for %{levels.Inquisitor} rd per day; can use a swift action to change the creature type"',
  'Cunning Initiative':'Section=combat Note="+%V Initiative"',
  'Detect Alignment':
    'Section=magic ' +
    'Note="Can cast <i>Detect Chaos</i>, <i>Detect Good</i>, <i>Detect Evil</i>, and <i>Detect Law</i> at will" ' +
    'Spells="Detect Chaos","Detect Evil","Detect Good","Detect Law" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Inquisitor',
  'Discern Lies':
    'Section=magic ' +
    'Note="Can use <i>Discern Lies</i> effects %{levels.Inquisitor} rd per day" ' +
    'Spells="Discern Lies" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Inquisitor',
  'Domain (Inquisitor)':'Section=feature Note="1 selection"',
  'Exploit Weakness':
    'Section=combat ' +
    'Note="Critical hits ignore DR and negate foe regeneration for 1 rd/Energy attacks inflict +1 HP per die vs. vulnerable foes"',
  'Greater Bane':'Section=combat Note="Has increased Bane effects"',
  'Judgment':
    'Section=combat ' +
    'Note="Can pronounce one of these judgments, gaining the specified bonus until combat ends, %{levels.Inquisitor>3?(levels.Inquisitor+2)//3+\' times\':\'once\'} per day: ' +
      'destruction (inflicts +%{1+levels.Inquisitor//3} weapon damage); ' +
      'healing (regains %{1+levels.Inquisitor//3} hit points per rd); ' +
      'justice (+%{1+levels.Inquisitor//5} attacks%{levels.Inquisitor>=10?\' and +\'+(2+levels.Inquisitor//5*2)+\' to confirm critical hits\':\'\'}); ' +
      'piercing (+%{1+levels.Inquisitor//3} concentration checks and +%{1+levels.Inquisitor//3} caster level to overcome spell resistance); ' +
      'protection (+%{1+levels.Inquisitor//5} Armor Class%{levels.Inquisitor>=10?\' and +\'+(2+levels.Inquisitor//5*2)+\' Armor Class vs. foe critical hit confirmation\':\'\'}); ' +
      'purity (+%{1+levels.Inquisitor//5} saves%{levels.Inquisitor>=10?\' and +\'+(2+levels.Inquisitor//5*2)+\' vs. curses, disease, and poison\':\'\'}); ' +
      'resiliency (DR %{1+levels.Inquisitor//5}, overcome by %{levels.Inquisitor>=10&&alignment!=\'Neutral\'?\'weapons with a specified opposed alignment component\':\'magic weapons\'}); ' +
      'resistance (resistance %{2+levels.Inquisitor//3*2} to a choice of acid, cold, electricity, fire, or sonic), ' +
      'smiting (weapons count as magic%{levels.Inquisitor>=10&&alignment!=\'Neutral\'?\', aligned, and adamantine\':levels.Inquisitor>=10?\' and adamantine\':levels.Inquisitor>=6&&alignment!=\'Neutral\'?\' and aligned\':\'\'} to overcome DR)"',
  'Monster Lore':
    'Section=skill ' +
    'Note="+%{wisdomModifier} Knowledge to identify creature abilities and weaknesses"',
  'Orisons':Pathfinder.FEATURES.Orisons,
  'Solo Tactics':
    'Section=combat ' +
    'Note="All allies are treated as having the same Teamwork feats for determining feat bonuses"',
  'Second Judgment':
    'Section=combat ' +
    'Note="Can use 2 judgments with 1 use of Judgment and can change 1 as a swift action"',
  'Slayer':
    'Section=combat ' +
    'Note="Increases the effects of a choice of Judgment upon each use to: ' +
      'destruction (inflicts +%{1+(levels.Inquisitor+5)//3} weapon damage); ' +
      'healing (regains %{1+(levels.Inquisitor+5)//3} hit points per rd); ' +
      'justice (+%{1+(levels.Inquisitor+5)//5} attacks%{levels.Inquisitor>=5?\' and +\'+(2+(levels.Inquisitor+5)//5*2)+\' to confirm critical hits\':\'\'}); ' +
      'piercing (+%{1+(levels.Inquisitor+5)//3} concentration checks and +%{1+(levels.Inquisitor+5)//3} caster level to overcome spell resistance); ' +
      'protection (+%{1+(levels.Inquisitor+5)//5} Armor Class%{levels.Inquisitor>=5?\' and +\'+(2+(levels.Inquisitor+5)//5*2)+\' Armor Class vs. foe critical hit confirmation\':\'\'}); ' +
      'purity (+%{1+(levels.Inquisitor+5)//5} saves%{levels.Inquisitor>=5?\' and +\'+(2+(levels.Inquisitor+5)//5*2)+\' vs. curses, disease, and poison\':\'\'}); ' +
      'resiliency (DR %{1+(levels.Inquisitor+5)//5}, overcome by %{levels.Inquisitor>=5&&alignment!=\'Neutral\'?\'weapons with a specified opposed alignment component\':\'magic weapons\'}); ' +
      'resistance (resistance %{2+(levels.Inquisitor+5)//3*2} to a choice of acid, cold, electricity, fire, or sonic), ' +
      'smiting (weapons count as magic%{levels.Inquisitor>=5&&alignment!=\'Neutral\'?\', aligned, and adamantine\':levels.Inquisitor>=5?\' and adamantine\':levels.Inquisitor>=1&&alignment!=\'Neutral\'?\' and aligned\':\'\'} to overcome DR)"',
  'Stalwart':
    'Section=save ' +
    'Note="Successful Fortitude or Will save yields no damage instead of half; wearing heavy armor negates"',
  'Stern Gaze':'Section=skill Note="+%V Intimidate/+%V Sense Motive"',
  'Teamwork Feat (Inquisitor)':
    'Section=feature,feature ' +
    'Note=' +
      '"+%V Teamwork feats",' +
      '"Can use a standard action to exchange the most recently acquired Teamwork feat for another %{wisdomModifier>1?wisdomModifier+\' times\':\'once\'} per day"',
  'Third Judgment':
    'Section=combat ' +
    'Note="Can use 3 judgments with 1 use of Judgment and can change 1 as a swift action"',
  'Track':Pathfinder.FEATURES.Track,
  'True Judgment':
    'Section=combat ' +
    'Note="R30\' Successful Judgment attack kills foe (save Fortitude DC %{10+levels.Inquisitor//2+wisdomModifier} negates) once per target per 24 hr; must wait 1d4 rd between uses"',

  // Oracle
  'Mystery':'Section=feature Note="1 selection"',
  "Oracle's Curse":'Section=feature Note="1 selection"',
  'Revelation':'Section=feature Note="%V selections"',
  // Orisons as above
  // Curses
  'Clouded Vision':
    'Section=feature ' +
    'Note="Has %{mysteryLevel>=5? 60 : 30}\' vision and Darkvision%1"',
  'Deaf':
    'Section=combat,magic,skill ' +
    'Note=' +
      '"%V Initiative",' +
      '"Can cast all spells silently",' +
      '"Automatically fails Perception that depends on sound/-4 opposed Perception%{mysteryLevel>=5 ? \'/+3 Perception that does not depend on sound\' : \'\'}%1"',
  'Haunted':
    'Section=feature,magic ' +
    'Note=' +
      '"Malevolent spirits inflict minor annoyances such as delaying item retrieval and scattering dropped items",' +
      '"Knows the %{mysteryLevel<15?\'\':\'<i>Reverse Gravity</i>, \'}%{mysteryLevel<10?\'\':\'<i>Telekinesis</i>, \'}%{mysteryLevel<5?\'\':\'<i>Levitate</i>, <i>Minor Image</i>, \'}<i>Ghost Sound</i>%{mysteryLevel<5?\'\':\',\'} and <i>Mage Hand</i> spells"',
  'Lame':
    'Section=ability,ability,save ' +
    'Note=' +
      '"%V Speed%1",' +
      '"Speed is unaffected by encumbrance",' +
      '"Has immunity to %V"',
  'Tongues':
    'Section=combat,skill,skill ' +
    'Note=' +
      '"Can speak only %{mysteryLevel<5?1:2} chosen outsider or elemental language%{mysteryLevel<5?\'\':\'s\'} during combat",' +
      '"+%V Language Count",' +
      '"Can %V any spoken language"',
  'Wasting':
    'Section=save,skill ' +
    'Note="%{mysteryLevel>=10 ? \'Has immunity to\' : \'+4 vs.\'} disease%{mysteryLevel>=5 ? \'/Has immunity to sickened\' : \'\'}%{mysteryLevel>=15 ? \' and nauseated\' : \'\'}",' +
      '"-4 on Charisma-based skills other than Intimidate"',
  // Battle Mystery
  'Battle Mystery':
    'Section=skill ' +
    'Note="Intimidate, Knowledge (Engineering), Perception, and Ride are class skills"',
  'Battlecry':
    'Section=combat ' +
    'Note="R100\' Allies gain +%{mysteryLevel<10 ?1:2} attacks, skill checks, and saves for %{charismaModifier} rd %{mysteryLevel>4?mysteryLevel//5+1+\' times\':\'once\'} per day"',
  'Battlefield Clarity':
    'Section=save ' +
    'Note="Can reroll with a +4 insight bonus a failed save vs. blindness, deafness, frightened, panicked, paralyzed, shaken, or stunned %{mysteryLevel>=7?(mysteryLevel+9)//8+\' times\':\'once\'} per day"',
  'Combat Healer':
    'Section=magic ' +
    'Note="Can use two spell slots to cast a <i>Cure</i> spell using a swift action %{mysteryLevel>10?(mysteryLevel-3)//4+\' times\':\'once\'} per day"',
  'Final Revelation (Battle Mystery)':
    'Section=combat ' +
    'Note="Can use a full-round action to take a full-attack action and move %{speed}\'/Critical hits ignore DR/+4 Armor Class vs. critical hit confirmation/Does not die until reaching -%{constitution*2+1} hit points"',
  'Iron Skin':
    'Section=magic ' +
    'Note="Cane use <i>Stoneskin</i> effects on self %{mysteryLevel>14?\'2 times\':\'once\'} per day" ' +
    'Spells="Stoneskin" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=mysteryLevel',
  'Maneuver Mastery':
    'Section=combat,feature ' +
    'Note=' +
      '"+%{mysteryLevel - mysteryLevel*3//4} CMB on chosen combat maneuver",' +
      '"+%V General Feat (Improved %{mysteryLevel>=11 ? \' and Greater\' : \'\'} combat maneuver)"',
  'Resiliency (Oracle)':
    'Section=combat,feature ' +
    'Note=' +
      '"Does not become disabled or staggered at 0 hit points%{mysteryLevel>=11 ? \'/Suffers no hit point loss from taking action while disabled\' : \'\'}",' +
      '"Has the Diehard feature"',
  'Skill At Arms':
    'Section=combat ' +
    'Note="Weapon Proficiency (Martial Weapons)/Armor Proficiency (Heavy)"',
  'Surprising Charge':
    'Section=combat ' +
    'Note="Can move as an immediate action %{mysteryLevel>6?(mysteryLevel+9)//8+\' times\':\'once\'} per day"',
  'War Sight':
    'Section=combat ' +
    'Note="Can take a choice of %{mysteryLevel<11?2:3} Initiative rolls%{mysteryLevel>=7?\' and can always act in the surprise round\':\'\'}"',
  'Weapon Mastery (Oracle)':
    'Section=feature ' +
    'Note="+%V General Feat (Weapon Focus%1 with a chosen weapon)"',
  // Bones Mystery
  'Armor Of Bones':
    'Section=combat ' +
    'Note="Can conjure armor that gives a +%{(mysteryLevel+5)//4*2>?4} armor bonus to Armor Class%{mysteryLevel>=13 ? \' and DR 5/bludgeoning\' : \'\'} for %{mysteryLevel} hr per day"',
  'Bleeding Wounds':
    'Section=magic ' +
    'Note="Successful negative energy spells inflict %{(mysteryLevel+5)//5} HP bleed per rd; a DC 15 Heal check or a healing effect ends"',
  'Bones Mystery':
    'Section=skill ' +
    'Note="Bluff, Disguise, Intimidate, and Stealth are class skills"',
  "Death's Touch":
    'Section=combat ' +
    'Note="Touch inflicts 1d6+%{mysteryLevel//2} HP negative energy %{charismaModifier+3} times per day; undead instead regain the same amount, plus +2 channel resistance for 1 min"',
  'Final Revelation (Bones Mystery)':
    'Section=combat,magic ' +
    'Note=' +
      '"Automatically stabilizes at negative hit points",' +
      '"Can cast <i>Bleed</i> or <i>Stabilize</i> as a free action once per rd, <i>Animate Dead</i> at will, and <i>Power Word Kill</i> vs. a target with up to 150 hit points once per day" ' +
    'Spells="Bleed","Stabilize","Animate Dead","Power Word Kill" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=mysteryLevel',
  'Near Death':
    'Section=save ' +
    'Note="+%{mysteryLevel<11?2:4} vs. disease, mental effects, %{mysteryLevel<7?\'and poison\':\'poison, death effects, sleep effects, and stunning\'}"',
  'Raise The Dead':
    'Section=magic ' +
    'Note="Can summon a %{mysteryLevel} HD %{mysteryLevel<7?\'skeleton or zombie\':mysteryLevel<15?\'bloody skeleton or fast zombie\':\'advanced skeleton or zombie\'} that serves for %{charismaModifier} rd %{mysteryLevel>9?\'2 times\':\'once\'} per day"',
  'Resist Life':
    'Section=save ' +
    'Note="Saves as undead vs. negative and positive energy%{mysteryLevel>=7?\' with +\'+(mysteryLevel<11?2:mysteryLevel<15?4:6)+\' channel resistance\':\'\'}"',
  'Soul Siphon':
    'Section=magic ' +
    'Note="R30\' Ranged touch attack inflicts a negative level lasting %{charismaModifier} min and restores %{mysteryLevel} hit points to self %{mysteryLevel>10?(mysteryLevel-3)//4+\' times\':\'once\'} per day"',
  'Spirit Walk':
    'Section=magic ' +
    'Note="Can become incorporeal for up to %{mysteryLevel} rd %{mysteryLevel>14?\'2 times\':\'once\'} per day"',
  'Undead Servitude':
    'Section=combat ' +
    'Note="Can use Command Undead %{charismaModifier+3+(combatNotes.extraChannel?2:0)} times per day"',
  'Voice Of The Grave':
    'Section=magic ' +
    'Note="Can use <i>Speak With Dead</i> effects %{mysteryLevel} rd per day%{mysteryLevel>4?\'; the target suffers -\'+mysteryLevel//5*2+\' on the save\':\'\'}" ' +
    'Spells="Speak With Dead" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=mysteryLevel',
  // Flame Mystery
  'Burning Magic':
    'Section=magic ' +
    'Note="Fire spells also inflict 1 HP per spell level fire each rd for 1d4 rd on a failed save (save Reflex ends; dousing with water gives +2 on the save, and immersion ends)"',
  'Cinder Dance':
    'Section=ability,feature ' +
    'Note=' +
      '"+10 Speed",' +
      '"Has the %V"',
  'Final Revelation (Flame Mystery)':
    'Section=magic ' +
    'Note="Can apply Enlarge Spell, Extend Spell, Silent Spell, or Still Spell when casting a fire spell without increasing the level or casting time"',
  'Fire Breath':
    'Section=combat ' +
    'Note="15\' cone inflicts %{mysteryLevel}d4 HP fire (save Reflex DC %{10+mysteryLevel//2+charismaModifier} half) %{mysteryLevel>4?mysteryLevel//5+1+\' times\':\'once\'} per day"',
  'Firestorm':
    'Section=combat ' +
    'Note="%{mysteryLevel} contiguous 10\' cubes inflict %{mysteryLevel}d6 HP fire (save Reflex DC %{10+mysteryLevel//2+charismaModifier} half) for %{charismaModifier} rd once per day"',
  'Flame Mystery':
    'Section=skill ' +
    'Note="Acrobatics, Climb, Intimidate, and Perform are class skills"',
  'Form Of Flame':
    'Section=magic ' +
    'Note="Can use <i>Elemental Body %{mysteryLevel<9?\'I\':mysteryLevel<11?\'II\':mysteryLevel<13?\'III\':\'IV\'}</i> effects to become a fire elemental for %{mysteryLevel} hr once per day" ' +
    'Spells=' +
      '"Elemental Body I","9:Elemental Body II","11:Elemental Body III",' +
      '"13:Elemental Body IV" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=mysteryLevel',
  'Gaze Of Flames':
    'Section=feature,magic ' +
    'Note=' +
      '"Can see through fire, fog, and smoke",' +
      '"R%{mysteryLevel*10}\' Can see out of any flame %V rd per day"',
  'Heat Aura':
    'Section=combat ' +
    'Note="Can use a swift action to inflict %{mysteryLevel//2>?1}d4 HP fire in a 10\' radius (save Reflex DC %{10+mysteryLevel//2+charismaModifier} half) and gain 20% concealment until the start of the next turn %{mysteryLevel>4?mysteryLevel//5+1+\' times\':\'once\'} per day"',
  'Molten Skin':'Section=save Note="Has %V to fire"',
  'Touch Of Flame':
    'Section=combat ' +
    'Note="Touch inflicts 1d6+%{mysteryLevel//2} HP fire %{charismaModifier+3} times per day%{mysteryLevel>=11?\', and weapons inflict +1d6 HP fire\':\'\'}"',
  'Wings Of Fire':
    'Section=ability ' +
    'Note="Can use swift actions to gain a 60\' fly Speed with average maneuverability for %{mysteryLevel} min per day"',
  // Heavens Mystery
  'Awesome Display':
    'Section=magic ' +
    'Note="Treats pattern illusion targets as having %{charismaModifier>?0} fewer HD"',
  'Coat Of Many Stars':
    'Section=combat ' +
    'Note="Can conjure a coat that gives a +%{(mysteryLevel+5)//4*2>?4} armor bonus to Armor Class%{mysteryLevel>=13 ? \' and DR 5/slashing\' : \'\'} for %{mysteryLevel} hr per day"',
  'Dweller In Darkness':
    'Section=magic ' +
    'Note="Can use <i>%{mysteryLevel<17?\'Phantasmal Killer\':\'Weird\'}</i> effects 1/dy" ' +
    'Spells="Phantasmal Killer","17:Weird" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=mysteryLevel',
  'Final Revelation (Heavens Mystery)':
    'Section=combat,feature,save,save ' +
    'Note=' +
      '"Automatically stabilizes at negative hit points/Automatically confirms critical hits",' +
      '"Receives automatic <i>Reincarnation</i> 3 days after death, maturing in 7 days",' +
      '"+%V Fortitude/+%V Reflex/+%V Will",' +
      '"Has immunity to fear"',
  'Guiding Star':
    'Section=feature,magic,skill ' +
    'Note=' +
      '"Can determine exact location when under a clear night sky",' +
      '"Can apply Empower Spell, Extend Spell, Silent Spell, or Still Spell when casting a spell outdoors without increasing the level or casting time once per night",' +
      '"+%{charismaModifier} Wisdom-linked skills when under a clear night sky"',
  'Heavens Mystery':
    'Section=skill ' +
    'Note="Fly, Knowledge (Arcana), Perception, and Survival are class skills"',
  'Interstellar Void':
    'Section=combat ' +
    'Note="R30\' Inflicts %{mysteryLevel}d6 HP cold%{mysteryLevel>=15?\', exhausted, and stunned for 1 rd\':mysteryLevel>=10?\' and fatigued\':\'\'} (save Fortitude DC %{10+mysteryLevel//2+charismaModifier} half HP only) %{mysteryLevel>9?\'2 times\':\'once\'} per day"',
  'Lure Of The Heavens':
    'Section=feature,magic ' +
    'Note=' +
      '"Leaves no tracks%{mysteryLevel<5?\'\':\' and can hover 6\\" above a surface\'}",' +
      '"Can use <i>Fly</i> effects for %{mysteryLevel} min per day" ' +
    'Spells="10:Fly" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=mysteryLevel',
  'Mantle Of Moonlight':
    'Section=combat,save ' +
    'Note="Melee touch attack forces a lycanthrope target into human form%{mysteryLevel>=5?\' or causes <i>Rage</i> effects\':\'\'} for %{mysteryLevel} rd %{mysteryLevel>9?mysteryLevel//5+\' times\':\'once\'} per day",' +
      '"Has immunity to lycanthropy" ' +
    'Spells="5:Rage" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=mysteryLevel',
  'Moonlight Bridge':
    'Section=magic ' +
    'Note="10\'x%{mysteryLevel*10}\' span provides passage for 24 hr or until self crosses %{charismaModifier} times per day"',
  'Spray Of Shooting Stars':
    'Section=combat ' +
    'Note="R60\' 5\' radius inflicts %{mysteryLevel}d4 HP fire (save Reflex DC %{10+mysteryLevel//2+charismaModifier} half) %{mysteryLevel>4?mysteryLevel//5+1+\' times\':\'once\'} per day"',
  'Star Chart':
    'Section=magic ' +
    'Note="Can use <i>Commune</i> effects via a 10 min contemplation once per day" ' +
    'Spells="Commune" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=mysteryLevel',
  // Life Mystery
  'Channel':
    'Section=feature ' +
    'Note="Has the Channel Energy feature (positive energy only)"',
  // Combat Healer as above
  'Delay Affliction':
    'Section=save ' +
    'Note="Can delay the effects of a failed save vs. disease or poison for %{mysteryLevel} hr %{mysteryLevel>6?(mysteryLevel+9)//8+\' times\':\'once\'} per day"',
  'Energy Body':
    'Section=combat ' +
    'Note="Can transform into an elemental form for %{mysteryLevel} rd per day; it lights a 10\' radius, inflicts 1d6+%{mysteryLevel} HP positive energy on undead with unarmed attacks or when an undead hits self with a melee attack, and can restore 1d6+%{mysteryLevel} hit points to self or a target in the same square once per rd"',
  'Enhanced Cures':
     'Section=magic ' +
     'Note="Caster level bonus for <i>Cure</i> spell effects is +%{mysteryLevel}"',
  'Final Revelation (Life Mystery)':
    'Section=combat,save,save ' +
    'Note=' +
      '"Does not die until reaching -%{constitution*2+1} hit points",' +
      '"Has immunity to bleed, death attack, exhaustion, fatigue, nausea, sickened, and negative level effects",' +
      '"Ability scores cannot be drained below 1/Saves vs. massive damage automatically succeed"',
  'Healing Hands':
    'Section=skill,skill ' +
    'Note=' +
      '"+4 Heal",' +
      '"Can use Heal on double the normal number of people simultaneously and can provide long-term care to self"',
  'Life Link (Oracle)':
    'Section=combat ' +
    'Note="R%{mysteryLevel*10+100}\' Can establish a bond with up to %{mysteryLevel} targets that transfers 5 hit points of damage per rd to self; can end as an immediate action, and moving out of range ends the bond"',
  'Life Mystery':
    'Section=skill ' +
    'Note="Handle Animal, Knowledge (Nature), and Survival are class skills"',
  'Lifesense':'Section=feature Note="Has 30\' Blindsight"',
  'Safe Curing':
    'Section=magic Note="Casting a <i>Cure</i> spell does not provoke AOO"',
  'Spirit Boost':
    'Section=magic ' +
    'Note="Up to %{mysteryLevel} excess hit points from a <i>Cure</i> spell become temporary hit points for the target for 1 rd"',
  // Lore Mystery
  'Arcane Archivist (Oracle)':
    'Section=magic ' +
    'Note="Can cast a Sorcerer/Wizard spell from a spellbook using a spell slot 1 level higher than normal once per day; doing so erases the spell from the spellbook"',
  'Automatic Writing':
    'Section=magic ' +
    'Note="1 hr meditation yields the results of a %{mysteryLevel>=8?\'<i>Commune</i>\':mysteryLevel>=5?\'90% effective <i>Divination</i>\':\'90% effective <i>Augury</i>\'} spell once per day" ' +
    'Spells="Augury","5:Divination","8:Commune" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=mysteryLevel',
  'Brain Drain':
    'Section=magic ' +
    'Note="R100\' Mental probe inflicts %{mysteryLevel}d4 HP and yields 1 Knowledge check per rd at the target\'s bonus (save Will DC %{10+mysteryLevel//2+charismaModifier} negates) for %{charismaModifier} rd %{mysteryLevel>4?mysteryLevel//5+1+\' times\':\'once\'} per day"',
  'Final Revelation (Lore Mystery)':
    'Section=magic,skill ' +
    'Note=' +
      '"Can cast <i>Wish</i> once per day; cannot be used for ability score bonuses or effects requiring expensive material components",' +
      '"Can take 20 on all Knowledge" ' +
    'Spells="Wish" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=mysteryLevel',
  'Focused Trance':
    'Section=skill ' +
    'Note="1d6 rd trance gives +%{mysteryLevel} saves vs. sonic and gaze attacks followed by a +20 Intelligence skill check %{charismaModifier} times per day"',
  'Lore Keeper (Oracle)':'Section=skill Note="+%1 all Knowledge"',
  'Lore Mystery':
    'Section=skill Note="Appraise and all Knowledge are class skills"',
  'Mental Acuity':'Section=ability Note="+%V Intelligence"',
  'Sidestep Secret':
    'Section=combat,save ' +
    'Note=' +
      '"Dexterity Armor Class adjustment uses Charisma instead",' +
      '"Dexterity Reflex adjustment uses Charisma instead"',
  'Spontaneous Symbology':
    'Section=magic ' +
    'Note="Can use spell slots to cast any <i>Symbol</i> spell" ' +
    'Spells=' +
      '"Symbol Of Death","Symbol Of Fear","Symbol Of Insanity",' +
      '"Symbol Of Pain","Symbol Of Persuasion","Symbol Of Sleep",' +
      '"Symbol Of Stunning","Symbol Of Weakness" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=mysteryLevel',
  'Think On It':
    'Section=skill ' +
    'Note="Can reroll with a +10 competence bonus a failed Knowledge once per day"',
  'Whirlwind Lesson':
    'Section=magic ' +
    'Note="Can permanently absorb lessons from a magical tome in 8 hr%{mysteryLevel>6?\' and share them with \'+(mysteryLevel>14?mysteryLevel+\' others\':\'1 other\')+\' for \'+charismaModifier+\' days\':\'\'}"',
  // Nature Mystery
  'Bonded Mount':
    'Section=feature Note="Has the Animal Companion feature with a mount"',
  'Erosion Touch':
    'Section=combat ' +
    'Note="Touch inflicts %{mysteryLevel}d6 HP on objects and constructs %{mysteryLevel>3?mysteryLevel//3+1+\' times\':\'once\'} per day"',
  'Final Revelation (Nature Mystery)':
    'Section=feature ' +
    'Note="Cocooning for 8 hr changes creature type, removes poisons and diseases, and restores full hit points and abilities once per day"',
  'Friend To The Animals':
    'Section=magic,save ' +
    'Note=' +
      '"Can learn all <i>Summon Nature\'s Ally</i> spells",' +
      '"R30\' Animals gain +%{charismaModifier} on all saves"',
  'Life Leach':
    'Section=combat ' +
    'Note="R30\' Target suffers %{mysteryLevel<?10}d6 HP (save Fortitude DC %{10+mysteryLevel//2+charismaModifier} half) and self gains equal temporary hit points for %{charismaModifier} hr %{mysteryLevel>10?(mysteryLevel-3)//4+\' times\':\'once\'} per day"',
  'Natural Divination':
    'Section=feature ' +
    'Note="10 min nature study gives a single +%{charismaModifier} save, +10 skill check, or +4 Initiative within 24 hr %{mysteryLevel>3?mysteryLevel//4+1+\' times\':\'once\'} per day"',
  'Nature Mystery':
    'Section=skill ' +
    'Note="Climb, Fly, Knowledge (Nature), Ride, Survival, and Swim are class skills"',
  "Nature's Whispers":
    'Section=combat ' +
    'Note="Uses Charisma instead of Dexterity for calculating Armor Class and CMD"',
  'Speak With Animals (Oracle)':
    'Section=magic ' +
    'Note="Can converse at will with %{mysteryLevel//3+1} chosen kind%{mysteryLevel>2?\'s\':\'\'} of animal"',
  'Spirit Of Nature':
    'Section=combat ' +
    'Note="Reaching negative hit points%{mysteryLevel<10?\' in a natural setting\':\'\'} automatically stabilizes self%{mysteryLevel>4?\' and gives fast healing \'+(mysteryLevel<15?1:3)+\' for 1d4 rd\':\'\'}"',
  'Transcendental Bond':
    'Section=magic ' +
    'Note="Can use <i>Telepathic Bond</i> effects on %{charismaModifier} allies for %{mysteryLevel} rd per day%{mysteryLevel>=10?\', and can cast a touch spell on 1 of these remotely once per day\':\'\'}" ' +
    'Spells="Telepathic Bond" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=mysteryLevel',
  'Undo Artifice':
    'Section=feature ' +
    'Note="Can disintegrate a nonliving item into raw materials (save Fortitude DC %{10+mysteryLevel//2+charismaModifier} negates) %{charismaModifier} times per day"',
  // Stone Mystery
  'Acid Skin':'Section=save Note="Has %V to acid"',
  'Clobbering Strike':
    'Section=magic ' +
    'Note="Can use a swift action after a critical hit with an attack spell to make a Trip attempt without provoking AOO"',
  'Crystal Sight':
    'Section=feature ' +
    'Note="Can see through %{mysteryLevel}\' of earth, sand, or stone or %{mysteryLevel}\\" of metal for %{mysteryLevel} rd per day"',
  // Earth Glide as Sorcerer
  'Final Revelation (Stone Mystery)':
    'Section=magic ' +
    'Note="Can apply Enlarge Spell, Extend Spell, Silent Spell, or Still Spell when casting an acid or earth spell without increasing the level or casting time"',
  'Mighty Pebble':
    'Section=combat ' +
    'Note="R20\' Can throw a pebble as a +%{mysteryLevel//4} ranged attack that inflicts %{mysteryLevel//2>?1}d6+%{mysteryLevel//4} HP bludgeoning and half as much in a 5\' radius (save Reflex DC %{10+mysteryLevel//2+charismaModifier} negates) %{mysteryLevel>4?mysteryLevel//5+1+\' times\':\'once\'} per day"',
  'Rock Throwing':
    'Section=combat ' +
    'Note="R20\' Can throw rocks as a +1 ranged attack that inflicts 2d%{size==\'Small\'?3:4}+%{(strengthModifier*1.5)//1} HP"',
  'Shard Explosion':
    'Section=combat ' +
    'Note="10\' radius inflicts %{mysteryLevel//2>?1}d6 HP piercing (save Reflex DC %{10+mysteryLevel//2+charismaModifier} half) and difficult terrain until the start of the next turn %{mysteryLevel>4?mysteryLevel//5+1+\' times\':\'once\'} per day"',
  'Steelbreaker Skin':
    'Section=combat ' +
    'Note="Can use a standard action to harden skin so that it inflicts %{mysteryLevel} HP on striking weapons%{mysteryLevel>=15?\', ignoring 10 points of hardness,\':\'\'} for %{mysteryLevel} min once per day"',
  'Stone Mystery':
    'Section=skill ' +
    'Note="Appraise, Climb, Intimidate, and Survival are class skills"',
  'Stone Stability':
    'Section=combat,feature ' +
    'Note=' +
      '"+4 CMD vs. Bull Rush and Trip while standing on ground",' +
      '"Has the %V"',
  'Touch Of Acid':
    'Section=combat ' +
    'Note="Touch inflicts 1d6+%{mysteryLevel//2} HP acid %{charismaModifier+3} times per day%{mysteryLevel>=11?\', and weapons inflict +1d6 HP acid\':\'\'}"',
  // Waves Mystery
  'Blizzard':
    'Section=combat ' +
    'Note="%{mysteryLevel} contiguous 10\' cubes inflict %{mysteryLevel}d4 HP cold (save Reflex DC %{10+mysteryLevel//2+charismaModifier} half), reduce vision to 5\', and inflict +5 Acrobatics DC for %{charismaModifier} rd once per day"',
  'Final Revelation (Waves Mystery)':
    'Section=magic ' +
    'Note="Can apply Enlarge Spell, Extend Spell, Silent Spell, or Still Spell when casting a cold or water spell without increasing the level or casting time"',
  'Fluid Nature':
    'Section=combat,feature ' +
    'Note=' +
      '"+4 CMD vs. Bull Rush, Drag, Grapple, Reposition, and Trip/Inflicts -4 on foe critical hit confirmations",' +
      '"Has the %V"',
  'Fluid Travel':
    'Section=ability ' +
    'Note="Can move at full Speed across liquid without contact damage%{mysteryLevel>6?\\" or breathe water and swim 60\' per rd underwater\\":\'\'} for %{mysteryLevel} hr per day"',
  'Freezing Spells':
    'Section=magic ' +
    'Note="Cold spells also inflict slowed for 1%{mysteryLevel<11?\'\':\'d4\'} rd on a failed save"',
  'Ice Armor':
    'Section=combat ' +
    'Note="Can conjure armor that gives a +%{((mysteryLevel+5)//4)*2>?4} armor bonus to Armor Class%{mysteryLevel<13?\' (\':\' and DR 5/piercing (both \'}+2 in cold and -2 in heat) for %{mysteryLevel} hr per day"',
  'Icy Skin':'Section=save Note="Has %V to cold"',
  'Punitive Transformation':
    'Section=magic ' +
    'Note="Can use <i>Baleful Polymorph</i> effects, lasting %{mysteryLevel} rd, to transform the target into a harmless animal %{charismaModifier} times per day" ' +
    'Spells="Baleful Polymorph" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=mysteryLevel',
  'Water Form':
    'Section=magic ' +
    'Note="Can use <i>Elemental Body %{mysteryLevel<9?\'I\':mysteryLevel<11?\'II\':mysteryLevel<13?\'III\':\'IV\'}</i> effects to become a water elemental for %{mysteryLevel} hr once per day" ' +
    'Spells=' +
      '"Elemental Body I","9:Elemental Body II","11:Elemental Body III",' +
      '"13:Elemental Body IV" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=mysteryLevel',
  'Water Sight':
    'Section=feature,magic ' +
    'Note=' +
      '"Can see normally through fog and mist",' +
      '"May use <i>%{mysteryLevel<15?\'\':\'Greater \'}Scrying</i> effects via a pool of water for %{mysteryLevel} rd per day" ' +
    'Spells="Scrying","15:Greater Scrying" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=mysteryLevel',
  'Waves Mystery':
    'Section=skill ' +
    'Note="Acrobatics, Escape Artist, Knowledge (Nature), and Swim are class skills"',
  'Wintry Touch':
    'Section=combat ' +
    'Note="Touch inflicts 1d6+%{mysteryLevel//2} HP cold %{charismaModifier+3} times per day%{mysteryLevel>=11?\', and weapons inflict +1d6 cold\':\'\'}"',
  // Wind Mystery
  'Air Barrier':
    'Section=combat ' +
    'Note="Can conjure an air shell that gives a +%{((mysteryLevel+5)//4)*2>?4} armor bonus to Armor Class%{mysteryLevel<13?\'\':\' and inflicts a 50% miss chance on foe ranged attacks\'} for %{mysteryLevel} hr per day"',
  'Final Revelation (Wind Mystery)':
    'Section=magic ' +
    'Note="May apply Enlarge Spell, Extend Spell, Silent Spell, or Still Spell to air and electricity spells w/out cost"',
  'Gaseous Form':
    'Section=magic ' +
    'Note="Can use <i>Gaseous Form</i> effects for %{mysteryLevel} min per day; including others uses an equal portion of daily time for each" ' +
    'Spells="Gaseous Form" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=mysteryLevel',
  'Invisibility':
    'Section=magic ' +
    'Note="Can use <i>Invisibility</i> effects for %{mysteryLevel} min per day%{mysteryLevel<9?\'\':\' or <i>Greater Invisibility</i> effects for \' + mysteryLevel + \' rd per day\'}" ' +
    'Spells="Invisibility","9:Greater Invisibility" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=mysteryLevel',
  'Lightning Breath':
    'Section=combat ' +
    'Note="30\' line inflicts %{mysteryLevel}d4 HP electricity (save Reflex DC %{10+mysteryLevel//2+charismaModifier} half) %{mysteryLevel>4?mysteryLevel//5+1+\' times\':\'once\'} per day"',
  'Spark Skin':'Section=save Note="Has %V to electricity"',
  'Thunderburst':
    'Section=combat ' +
    'Note="R100\' %{(mysteryLevel+9)//4*5>?20}\' radius inflicts %{mysteryLevel}d6 HP bludgeoning and deafness for 1 hr (save Fortitude DC %{10+mysteryLevel//2+charismaModifier} half HP only) %{mysteryLevel>10?(mysteryLevel-3)//4+\' times\':\'once\'} per day"',
  'Touch Of Electricity':
    'Section=combat ' +
    'Note="Touch inflicts 1d6+%{mysteryLevel//2} HP electricity %{charismaModifier+3} times per day%{mysteryLevel>=11?\', and weapons inflict +1d6 electricity\':\'\'}"',
  'Vortex Spells':
    'Section=magic ' +
    'Note="Critical hits with spells stagger the target for 1%{mysteryLevel<11?\'\':\'d4\'} rd"',
  'Wind Mystery':
    'Section=skill ' +
    'Note="Acrobatics, Escape Artist, Fly, and Stealth are class skills"',
  'Wind Sight':
    'Section=skill ' +
    'Note="Ignores Perception penalties from wind and the first 100\' distance%{mysteryLevel<7?\'\':\' and can view and hear any unobstructed area for \'+mysteryLevel+\' rd per day\'}"',
  'Wings Of Air':
    'Section=ability ' +
    'Note="Can use swift actions to gain a %{mysteryLevel>=10 ? 90 : 60}\' fly Speed with good maneuverability for %{mysteryLevel} min per day"',

  // Summoner
  'Aspect':
    'Section=companion ' +
    'Note="Can use 2 points from evolution pool to apply 2 points of evolutions to self; cannot be used for ability increases"',
  'Bond Senses':
    'Section=companion ' +
    'Note="Can perceive via eidolon senses when on the same plane for %{levels.Summoner} rd per day"',
  'Cantrips':Pathfinder.FEATURES.Cantrips,
  'Eidolon':
    'Section=companion ' +
    'Note="Has a special bond with an outsider that has the same alignment, knows the same languages, shares a glowing rune, is not prevented from contact by spells such as <i>Protection From Evil</i>, and has a form and stats dependent on Summoner level; summoning takes 1 min and lasts until dismissed or killed; eidolon death prevents renewed summoning until the next day, with half hit points restored,"',
  'Evolution Pool':'Section=companion Note="%V points"',
  'Greater Aspect':
    'Section=companion ' +
    'Note="Can use 3 points from evolution pool to apply 6 points of evolutions to self; cannot be used for ability increases"',
  'Greater Shield Ally':
    'Section=combat,combat,save ' +
    'Note=' +
      '"Has increased Shield Ally effects",' +
      '"Allies gain +2 Armor Class when eidolon is within reach",' +
      '"Allies gain +2 saves when eidolon is within reach"',
  'Life Bond':
    'Section=combat ' +
    'Note="Transfers to eidolon damage that would reduce self to negative hit points"',
  'Life Link (Summoner)':
    'Section=combat,companion ' +
    'Note=' +
      '"Can use a free action to transfer damage from eidolon to self to prevent a forced return to its home plane",' +
      '"Eidolon\'s current and maximum hit points are reduced by 50% or 75% when it is greater than 100\' or 1000\' away, and it is forced to its home plane if the distance exceeds 10,000\'"',
  "Maker's Call":
    'Section=magic ' +
    'Note="Can use <i>Dimension Door</i> effects to bring eidolon to an adjacent spot %{levels.Summoner>9?(levels.Summoner-2)//4+\' times\':\'once\'} per day" ' +
    'Spells="Dimension Door" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Summoner',
  'Merge Forms':
    'Section=companion ' +
    'Note="Can merge into eidolon, speaking through it, controlling its actions (which allows spellcasting), perceiving through its senses, becoming protected from harm, and suspending spells and effects affecting self, for %{levels.Summoner} rd per day; death of the eidolon while merged inflicts on self 4d6 HP and stunned for 1 rd"',
  'Shield Ally (Summoner)':
    'Section=combat,save ' +
    'Note=' +
      '"+%{combatNotes.greaterShieldAlly?4:2} Armor Class when eidolon is within reach",' +
      '"+%{combatNotes.greaterShieldAlly?4:2} saves when eidolon is within reach"',
  'Simple Somatics':Pathfinder.FEATURES['Simple Somatics'],
  'Small Eidolon':
    'Section=companion,companion ' +
    'Note=' +
      '"Eidolon is Small and has -4 Strength, +2 Dexterity, -2 Constitution, a +1 size bonus to Armor Class, +1 attack, -1 CMB and CMD, and -1 damage die step",' +
      '"Eidolon has +2 Fly and +4 Stealth"',
  'Summon Monster':
    'Section=magic ' +
    'Note="Can cast <i>Summon Monster %V</i>%{levels.Summoner>=19?\' or <i>Gate</i>\':\'\'}, lasting %{levels.Summoner} min, when eidolon is not present %{3+charismaModifier} times per day"',
  'Transposition':
    'Section=magic Note="Can use Maker\'s Call to swap places with eidolon"',
  'Twin Eidolon':
    'Section=magic ' +
    'Note="Can take the form of eidolon for %{levels.Summoner} min per day"',
  // Eidolon special abilities
  'Biped Eidolon':
    'Section=companion ' +
    'Note="Has the Claws, Limbs (Arms), and Limbs (Legs) evolutions"',
  'Quadruped Eidolon':
    'Section=companion Note="Has the Bite and Limbs (Legs) (x2) evolutions"',
  'Serpentine Eidolon':
    'Section=companion ' +
    'Note="Has the Bite, Climb, Reach, Tail, and Tail Slap evolutions"',
  'Ability Score Increase':Pathfinder.FEATURES['Ability Score Increase'],
  'Darkvision (Companion)':
    'Section=companion ' +
    'Note="R60\' Companion has black and white vision in complete darkness"',
  'Devotion':Pathfinder.FEATURES.Devotion,
  'Evasion (Companion)':Pathfinder.FEATURES['Evasion (Companion)'],
  'Improved Evasion Companion)':
    Pathfinder.FEATURES['Improved Evasion (Companion)'],
  'Link (Summoner)':
    'Section=companion ' +
    'Note="Can communicate with eidolon over any distance while on same plane/Magic items worn by eidolon count as using slots on self"',
  'Multiattack':Pathfinder.FEATURES.Multiattack,
  'Share Spells (Summoner)':
    'Section=companion Note="Can use touch to cast self spells on eidolon"',
  // 1-Point Evolutions
  'Bite Evolution':
    'Section=companion ' +
    'Note="Bite inflicts %{eidolonDamageMedium}%{eidolonBiteDamageBonus} HP"',
  'Claws Evolution':
    'Section=companion ' +
    'Note="Claws inflict %{eidolonDamageLight}%{eidolonPrimaryDamageBonus} HP each"',
  'Climb Evolution':
    'Section=companion ' +
    'Note="Has a %{animalCompanionStats.Speed+($\'features.Climb Evolution\'-1)*20}\' climb Speed"',
  'Gills Evolution':'Section=companion Note="Can breathe underwater"',
  'Improved Damage Evolution':
    'Section=companion ' +
    'Note="Increases the damage from %{$\'features.Improved Damage Evolution\'>1?$\'features.Improved Damage Evolution\'+\' chosen natural weapons\':\'a chosen natural weapon\'} by 1 die type"',
  'Improved Natural Armor Evolution':
    'Section=companion Note="Has a +%V natural armor bonus to Armor Class"',
  'Magic Attacks Evolution':
    'Section=companion ' +
    'Note="Natural attacks count as magic%{levels.Summoner>=10?\' and aligned\':\'\'}"',
  'Mount Evolution':'Section=companion Note="Self may ride eidolon"',
  'Pincers Evolution':
    'Section=companion ' +
    'Note="Pincers inflict %{eidolonDamageMedium}%{eidolonSecondaryDamageBonus} HP each"',
  'Pounce Evolution':
    'Section=companion ' +
    'Note="Eidolon can take a full-attack action after a charge"',
  'Pull Evolution':
    'Section=companion ' +
    'Note="Successful attacks with %{$\'features.Push Evolution\'>1?$\'features.Push Evolution\'+\' chosen natural weapons\':\'a chosen natural weapon\'} allow a free combat maneuver to make a 5\' pull"',
  'Push Evolution':
    'Section=companion ' +
    'Note="Successful attacks with %{$\'features.Push Evolution\'>1?$\'features.Push Evolution\'+\' chosen natural weapons\':\'a chosen natural weapon\'} allow a free combat maneuver to make a 5\' push"',
  'Reach Evolution':
    'Section=companion Note="Chosen natural attack has +5\' reach"',
  'Resistance Evolution':
    'Section=companion ' +
    'Note="Has resistance %{(levels.Summoner+5)//5*5<?15} to %{$\'features.Resistance Evolution\'>1?$\'features.Resistance Evolution\'+\' choices\':\'a choice\'} of acid, cold, electricity, fire, or sonic"',
  'Scent Evolution':'Section=companion Note="Can detect creatures via smell"',
  'Skilled Evolution':
    'Section=companion ' +
    'Note="+8 on %{$\'features.Skilled Evolution\'>1?$\'features.Skilled Evolution\'+\' chosen skills\':\'a chosen skill\'}"',
  'Slam Evolution':
    'Section=companion ' +
    'Note="Slams inflict %{eidolonDamageHeavy}%{eidolonPrimaryDamageBonus} HP each"',
  'Sting Evolution':
    'Section=companion ' +
    'Note="Stings inflict %{eidolonDamageLight}%{eidolonPrimaryDamageBonus} HP each"',
  'Swim Evolution':
    'Section=companion ' +
    'Note="Has a %{animalCompanionStats.Speed+($\'features.Swim Evolution\'-1)*20}\' swim Speed"',
  'Tail Evolution':
    'Section=companion ' +
    'Note="+%{$\'features.Tail Evolution\'*2} Acrobatics to balance"',
  'Tail Slap Evolution':
    'Section=companion ' +
    'Note="Slaps inflict %{eidolonDamageMedium}%{eidolonSecondaryDamageBonus} HP each"',
  'Tentacle Evolution':
    'Section=companion ' +
    'Note="Tentacles inflict %{eidolonDamageLight}%{eidolonSecondaryDamageBonus} HP each"',
  'Wing Buffet Evolution':
    'Section=companion ' +
    'Note="2 wing attacks inflict %{eidolonDamageLight}%{eidolonSecondaryDamageBonus} HP each"',
  // 2-Point Evolutions
  'Ability Increase Evolution':
    'Section=companion ' +
    'Note="+2 on %{$\'features.Ability Increase Evolution\'>1?$\'features.Ability Increase Evolution\'+\' choices of abilities\':\'a choice of ability\'}"',
  'Constrict Evolution':
    'Section=companion ' +
    'Note="Successful grapple inflicts damage equal to that of the grab attack"',
  'Energy Attacks Evolution':
    'Section=companion ' +
    'Note="Natural attack inflicts +1d6 HP of a choice of acid, cold, electricity, or fire"',
  'Flight Evolution':
    'Section=companion ' +
    'Note="Has a %{animalCompanionStats.Speed+($\'features.Flight Evolution\'-1)*20}\' fly Speed with %{$\'features.Flight Evolution\'>1?\'perfect\':companionStats.Size==\'H\'?\'poor\':companionStats.Size==\'L\'?\'average\':\'good\'} maneuverability"',
  'Gore Evolution':
    'Section=companion ' +
    'Note="Horn inflicts %{eidolonDamageMedium}%{eidolonPrimaryDamageBonus} HP"',
  'Grab Evolution':
    'Section=companion ' +
    'Note="Successful attack with a chosen natural weapon allows a free combat maneuver to grapple/+4 grapple CMB"',
  'Immunity Evolution':
    'Section=companion ' +
    'Note="Companion has immunity to %{$\'features.Immunity Evolution\'>1?$\'features.Immunity Evolution\'+\' choices\':\'a choice\'} of acid, cold, electricity, fire, and sonic"',
  'Limbs (Arms) Evolution':
    'Section=companion ' +
    'Note="Has %{$\'features.Limbs (Arms) Evolution\'>1?$\'features.Limbs (Arms) Evolution\'+\' pairs\':\'a pair\'} of arms"',
  'Limbs (Legs) Evolution':
    'Section=companion,companion ' +
    'Note=' +
      '"+%V eidolon Speed",' +
      '"Has %{$\'features.Limbs (Legs) Evolution\'>1?$\'features.Limbs (Legs) Evolution\'+\' pairs\':\'a pair\'} of legs"',
  'Poison Evolution':
    'Section=companion ' +
    'Note="Chosen natural attack also inflicts 1d4 points of %{$\'features.Poison Evolution\'>1?\'Constitution\':\'Strength\'} damage each rd for 4 rd (save Fortitude DC %{10+animalCompanionStats.HD//2+(animalCompanionStats.Con-10)//2} negates) once per rd"',
  'Rake Evolution':
    'Section=companion ' +
    'Note="Can make 2 claw rake attacks that inflict %{eidolonDamageLight}%{eidolonPrimaryDamageBonus} HP each on a grappled foe"',
  'Rend Evolution':
    'Section=companion ' +
    'Note="2 successful attacks with claws inflict +%{eidolonDamageLight}%{animalCompanionStats.Str<10?(animalCompanionStats.Str-10)//2:animalCompanionStats.Str>11?\'+\'+(animalCompanionStats.Str-10)//2*1.5//1:\'\'} HP"',
  'Trample Evolution':
    'Section=companion ' +
    'Note="Can make a full-round automatic overrun that inflicts %{eidolonDamageMedium}%{animalCompanionStats.Str<10?(animalCompanionStats.Str-10)//2:animalCompanionStats.Str>11?\'+\'+(animalCompanionStats.Str-10)//2*1.5//1:\'\'} HP (save Reflex DC %{10+animalCompanionStats.HD//2+(animalCompanionStats.Str-10)//2} half; a target can forgo the save to make an AOO at a -4 penalty)"',
  'Tremorsense Evolution':
    'Section=companion Note="R30\' Can sense creatures via ground vibrations"',
  'Trip Evolution':
    'Section=companion ' +
    'Note="Successful bite allows a free combat maneuver to trip"',
  'Weapon Training Evolution':
    'Section=companion ' +
    'Note="Eidolon is proficient with simple%{$\'features.Weapon Training Evolution\'>1?\' and martial\':\'\'} weapons"',
  // 3-Point Evolutions
  'Blindsense Evolution':
    'Section=companion Note="R30\' Can detect unseen creatures"',
  'Burrow Evolution':
    'Section=companion ' +
    'Note="Has a %{animalCompanionStats.Speed//2}\' burrow Speed"',
  'Damage Reduction Evolution':
    'Section=companion ' +
    'Note="Has DR %{$\'features.Damage Reduction Evolution\'>1?10:5}, overcome by weapons with a chosen alignment component"',
  'Frightful Presence Evolution':
    'Section=companion ' +
    'Note="R30\' Foes with up to %{animalCompanionStats.HD-4} HD suffer frightened, and those with up to %{animalCompanionStats.HD} HD suffer shaken, (save Will DC %{10+animalCompanionStats.HD//2+(animalCompanionStats.Cha-10)//2} negates) for 3d6 rd"',
  'Swallow Whole Evolution':
    'Section=companion ' +
    'Note="Can attempt a combat maneuver to swallow a creature grappled by a bite attack, inflicting bite damage plus 1d6 HP bludgeoning each rd on success; swallowed foes can emerge by escaping the grapple or by using a light slashing or piercing weapon to cut its way free by inflicting %{animalCompanionStats.HP//10} HP vs. AC %{10+(animalCompanionStats.AC-10)//2}"',
  'Web Evolution':
    'Section=companion ' +
    'Note="R50\' Can entangle a target (DC %{10+animalCompanionStats.HD//2+(animalCompanionStats.Con-10)//2} Escape Artist or -4 Strength ends) 8 times per day"',
  // 4-Point Evolutions
  'Blindsight Evolution':
    'Section=companion Note="R30\' Can maneuver and fight without vision"',
  'Breath Weapon Evolution':
    'Section=companion ' +
    'Note="30\' cone or 60\' line inflicts %{animalCompanionStats.HD}d6 HP of a choice of acid, cold, electricity, or fire (save Reflex DC %{10+animalCompanionStats.HD//2+(animalCompanionStats.Con-10)//2} half) %{$\'features.Breath Weapon Evolution\'>1?$\'features.Breath Weapon Evolution\'+\' times\':\'once\'} per day"',
  'Fast Healing Evolution':
    'Section=companion Note="Regains %{$\'features.Fast Healing Evolution\'} hit point%{$\'features.Fast Healing Evolution\'>1?\'s\':\'\'} per rd"',
  'Large Evolution':
    'Section=companion,companion ' +
    'Note=' +
      '"Eidolon is %V and has +%{$\'features.Large Evolution\'*8} Strength, %{$\'features.Large Evolution\'*-2} Dexterity, +%{$\'features.Large Evolution\'*4} Constitution, a %{$\'features.Large Evolution\'*-1} size penalty to Armor Class, +%{$\'features.Large Evolution\'} CMB/CMD, and %{$\'features.Large Evolution\'*-1} Attack",' +
      '"Has%{$\'animalCompanion.Biped Eidolon\'&&$\'features.Large Evolution\'>1?\\" 15\' reach,\\":$\'animalCompanion.Biped Eidolon\'||$\'features.Large Evolution\'>1?\\" 10\' reach,\\":\'\'} %{$\'features.Large Evolution\'*-2} Fly and %{$\'features.Large Evolution\'*-4} Stealth"',
  'Spell Resistance Evolution':
    'Section=companion Note="Has SR %{levels.Summoner+11}"',

  // Witch
  // Cantrips as above
  'Familiar Centipede':'Section=skill Note="+3 Stealth"',
  'Familiar Crab':'Section=combat Note="+2 Grapple checks"',
  'Familiar Fox':'Section=save Note="+2 Reflex"',
  'Familiar Octopus':'Section=skill Note="+3 Swim"',
  'Familiar Scorpion':'Section=combat Note="+2 Initiative"',
  'Familiar Spider':'Section=skill Note="+3 Climb"',
  'Hex':'Section=feature Note="%V selections"',
  'Patron':
    'Section=feature,magic ' +
    'Note=' +
      '"1 selection",' +
      '"Knows additional spells"',
  "Witch's Familiar":
    'Section=feature,magic ' +
    'Note=' +
      '"Has the Familiar %{levels.Witch>2?\'and Deliver Touch Spells features\':\'feature\'}",' +
      '"Must commune with familiar each day to prepare spells"',
  // Hexes
  'Blight Hex':
    'Section=magic ' +
    'Note="Can use touch to kill vegetation in a %{levels.Witch * 10}\' radius over the course of a week or use a melee touch attack to impose a curse on an animal or plant creature (save Will DC %{hexDC} negates) that inflicts 1 point of Constitution damage each day; can have only 1 Blight curse active at a time"',
  'Cackle Hex':
    'Section=combat ' +
    'Note="R30\' Can use a move action to extend self Agony, Charm, Evil Eye, Fortune, and Misfortune hex effects for 1 rd"',
  'Cauldron Hex':
    'Section=feature,skill ' +
    'Note=' +
      '"Has the Brew Potion feature",' +
      '"+4 Craft (Alchemy)"',
  'Charm Hex':
    'Section=combat ' +
    'Note="R30\' Can improve the attitude of a target animal or humanoid by %{levels.Witch>=8?2:1} (save Will DC %{hexDC} negates) for %{intelligenceModifier>?1} rd once per target per day"',
  'Coven Hex':
    'Section=combat,feature ' +
    'Note=' +
      '"R30\' Can use aid another to give a target with the Coven hex +1 caster level for 1 rd",' +
      '"Can participate in a hag coven"',
  'Disguise Hex':
    'Section=magic ' +
    'Note="Can use <i>Disguise Self</i> effects for %{levels.Witch} hr per day" ' +
    'Spells="Disguise Self" ' +
    'SpellAbility=Intelligence ' +
    'SpellLevel=levels.Witch',
  'Evil Eye Hex':
    'Section=combat ' +
    'Note="R30\' Inflicts %{levels.Witch>=8?-4:-2} on a choice of Armor Class, ability checks, attacks, saves, or skill checks for %{(3+intelligenceModifier)>?1} rd (save Will DC %{hexDC} effects last for 1 rd)"',
  'Flight Hex':
    'Section=magic,skill ' +
    'Note=' +
      '"Can cast <i>Feather Fall</i> on self at will%{levels.Witch>2?(levels.Witch>4?\',\':\' and\')+\' <i>Levitate</i> on self once per day\':\'\'}%{levels.Witch>4?\', and <i>Fly</i> on self for \'+levels.Witch+\' min per day\':\'\'}",' +
      '"+4 Swim" ' +
    'Spells="Feather Fall","3:Levitate","5:Fly" ' +
    'SpellAbility=Intelligence ' +
    'SpellLevel=levels.Witch',
  'Fortune Hex':
    'Section=combat ' +
    'Note="R30\' Allows a target to take the better of 2 rolls on an ability check, attack, save, or skill check once per rd for %{levels.Witch>=16?3:levels.Witch>=8?2:1} rd once per target per day"',
  'Healing Hex':
    'Section=magic ' +
    'Note="Can use <i>Cure %{levels.Witch>=5?\'Moderate\':\'Light\'} Wounds</i> effects once per target per day" ' +
    'Spells="Cure Light Wounds","5:Cure Moderate Wounds" ' +
    'SpellAbility=Intelligence ' +
    'SpellLevel=levels.Witch',
  'Misfortune Hex':
    'Section=combat ' +
    'Note="R30\' Forces a target to take the worse of 2 rolls on ability checks, attacks, saves, and skill checks (save Will DC %{hexDC} negates) for %{levels.Witch>=16?3:levels.Witch>=8?2:1} rd once per target per day"',
  'Slumber Hex':
    'Section=magic ' +
    'Note=' +
      '"R30\' Can use <i>Sleep</i> effects on a creature of any HD (save Will DC %{hexDC} negates) for %{levels.Witch} rd once per target per day" ' +
    'Spells="Sleep" ' +
    'SpellAbility=Intelligence ' +
    'SpellLevel=levels.Witch',
  'Tongues Hex':
    'Section=magic ' +
    'Note=' +
      '"Can use <i>Comprehend Languages</i>%{levels.Witch>=5?\' and <i>Tongues</i>\':\'\'} effects on self for %{levels.Witch} min per day" ' +
    'Spells="Comprehend Languages","5:Tongues" ' +
    'SpellAbility=Intelligence ' +
    'SpellLevel=levels.Witch',
  'Ward Hex':
    'Section=combat ' +
    'Note="Gives the target +%{levels.Witch>=16?4:levels.Witch>=8?3:2} Armor Class and saves until it fails a save or a foe hits it; can have only 1 Ward hex active at a time"',
  // Major Hexes
  'Agony Hex':
    'Section=combat ' +
    'Note="R60\' Inflicts nauseated for %{levels.Witch} rd (save Fortitude DC %{hexDC} negates; additional saves each rd end) once per target per day"',
  "Hag's Eye Hex":
    'Section=magic ' +
    'Note=' +
      '"Can use <i>Arcane Eye</i> effects %{levels.Witch} min per day%{$\'features.Coven Hex\'?\\" and share its vision with witches within 10\'\\":\'\'}" ' +
    'Spells="Arcane Eye" ' +
    'SpellAbility=Intelligence ' +
    'SpellLevel=levels.Witch',
  'Major Healing Hex':
    'Section=magic ' +
    'Note="Can use <i>Cure %{levels.Witch>=15?\'Critical\':\'Serious\'} Wounds</i> effects once per target per day" ' +
    'Spells="Cure Serious Wounds","15:Cure Critical Wounds" ' +
    'SpellAbility=Intelligence ' +
    'SpellLevel=levels.Witch',
  'Nightmares Hex':
    'Section=magic ' +
    'Note="R60\' Can use <i>Nightmare</i> effects (save Will DC %{hexDC} negates; additional saves each night end) at will" ' +
    'Spells="Nightmare" ' +
    'SpellAbility=Intelligence ' +
    'SpellLevel=levels.Witch',
  'Retribution Hex':
    'Section=combat ' +
    'Note="R60\' Target suffers half as much damage as it inflicts (save Will DC %{hexDC} negates) for %{intelligenceModifier>?1} rd"',
  'Vision Hex':
    'Section=magic ' +
    'Note="Gives the touched target a vision of a possible event within the next year (save Will DC %{hexDC} negates)"',
  'Waxen Image Hex':
    'Section=combat ' +
    'Note="R30\' Can use a full-round action to create a wax image of a target that can be used %{intelligenceModifier>1?intelligenceModifier+\' times\':\'once\'} to force the target to move, attack itself, lie down, or drop an object, or to inflict sickened and staggered on the target for 1 rd (save Will DC %{hexDC} negates; additional saves upon each use end), once per target per day"',
  'Weather Control Hex':
    'Section=magic ' +
    'Note="Can perform a 1 hr ritual to use <i>Control Weather</i> effects once per day" ' +
    'Spells="Control Weather" ' +
    'SpellAbility=Intelligence ' +
    'SpellLevel=levels.Witch',
  // Grand Hexes
  'Death Curse Hex':
    'Section=combat ' +
    'Note="R30\' Target becomes fatigued (save Will DC %{hexDC} negates) for 1 rd, then exhausted for 1 rd, then dies (save Fortitude DC %{hexDC} inflicts 4d6+%{levels.Witch} HP) once per target per day"',
  'Eternal Slumber Hex':
    'Section=combat ' +
    'Note="Touch or a poison lasting 1 min inflicts permanent sleep (save Will DC %{hexDC} negates) once target per day"',
  'Forced Reincarnation Hex':
    'Section=magic ' +
    'Note=' +
      '"R30\' Inflicts death and <i>Reincarnate</i> effects (save Will DC %{hexDC} negates) once per target per day" ' +
      'Spells="Reincarnate" ' +
      'SpellAbility=Intelligence ' +
      'SpellLevel=levels.Witch',
  'Life Giver Hex':
    'Section=magic ' +
    'Note="Can use <i>Resurrection</i> effects once per day" ' +
    'Spells="Resurrection" ' +
    'SpellAbility=Intelligence ' +
    'SpellLevel=levels.Witch',
  'Natural Disaster Hex':
    'Section=magic ' +
    'Note=' +
      '"Can combine <i>Storm Of Vengeance</i> and <i>Earthquake</i> effects once per day" ' +
    'Spells="Earthquake","Storm Of Vengeance" ' +
    'SpellAbility=Intelligence ' +
    'SpellLevel=levels.Witch',

  // Barbarian
  // Rage Powers
  'Beast Totem':
    'Section=combat Note="+%V natural armor bonus to Armor Class during rage"',
  'Greater Beast Totem':
    'Section=combat,combat ' +
    'Note=' +
      '"Has increased Lesser Beast Totem effects",' +
      '"Can take a full-attack action after a charge during rage"',
  'Lesser Beast Totem':
    'Section=combat ' +
    'Note="Two claws inflict 1d%{(combatNotes.greaterBeastTotem?8:6)+(size==\'Small\'?-2:0)}%{strengthModifier>0?\'+\'+strengthModifier:strengthModifier<0?strengthModifier:\'\'} x%{combatNotes.greaterBeastTotem?3:2}@20 HP slashing during rage"',
  'Boasting Taunt':
    'Section=combat ' +
    'Note="Successful Intimidate during rage, with a +2 bonus per alcoholic drink taken, inflicts shaken on the target until it attacks self"',
  'Brawler':
    'Section=combat ' +
    'Note="Unarmed strikes %{$\'features.Improved Unarmed Strike\'?\'inflict 1d\'+(size==\'Small\'?4:6):\'provoke no AOO and can inflict lethal damage\'} during rage"',
  'Greater Brawler':
    'Section=combat ' +
    'Note="Reduces the attack penalties when fighting with a weapon in each hand by 2 for the primary hand and 6 for the off hand during rage"',
  'Chaos Totem':
    'Section=combat,skill ' +
    'Note=' +
      '"Has a 25% chance to ignore critical hit and sneak attack damage during rage",' +
      '"+4 Escape Artist during rage"',
  'Greater Chaos Totem':
    'Section=combat ' +
    'Note="Has DR %{ragePowerLevel//2}/lawful, and weapons are considered chaotic for overcoming DR, during rage"',
  'Lesser Chaos Totem':
    'Section=combat,save ' +
    'Note=' +
      '"+%{$\'features.Chaos Totem\'?2:1)+($\'features.Greater Chaos Totem\'?1:0)} deflection bonus to Armor Class vs. lawful foes during rage",' +
      '"+%{$\'features.Chaos Totem\'?2:1)+($\'features.Greater Chaos Totem\'?1:0)} vs. confusion, insanity, polymorph, and lawful effects during rage"',
  'Come And Get Me':
    'Section=combat ' +
    'Note="Can give foes +4 attacks and damage to gain an AOO before every foe attack until the beginning of the next turn during rage"',
  'Elemental Rage':
    'Section=combat ' +
    'Note="Attacks inflict +1d6 HP of a choice of acid, cold, electricity, or fire during rage"',
  'Greater Elemental Rage':
   'Section=combat ' +
   'Note="Critical hits inflict +1d10 HP to +3d10 HP, depending on the weapon\'s critical multiplier, of the energy type chosen for Elemental Rage during rage"',
  'Lesser Elemental Rage':
    'Section=combat ' +
    'Note="Can use a swift action to have attacks inflict +1d6 HP of a choice of acid, cold, electricity, or fire for 1 rd once per rage"',
  'Energy Absorption (Barbarian)':
    'Section=combat ' +
    'Note="Can convert damage from an energy type subject to Energy Resistance to 1/3 as many temporary hit points once per rage"',
  'Energy Eruption':
    'Section=combat ' +
    'Note="Can convert energy damage to self into a single R60\' line or R30\' cone breath attack that inflicts equal HP (save Reflex DC %{10+ragePowerLevel//2+constitutionModifier} half), usable until the end of the rage, once per rage"',
  'Energy Resistance':
    'Section=save ' +
    'Note="Has resistance %{ragePowerLevel//2>?1} to %{$\'barbarianFeatures.Energy Resistance\'} choice%{$\'barbarianFeatures.Energy Resistance\'>1?\'s\':\'\'} of acid, cold, electricity, fire, and sonic during rage"',
  'Greater Energy Resistance':
    'Section=save ' +
    'Note="Can reduce by half the damage from a energy type subject to Energy Resistance before applying the resistance once per rage"',
  'Ferocious Mount':
    'Section=combat ' +
    'Note="Can give rage benefits to mount when adjacent or mounted during rage; this uses an equal number of daily rage rd"',
  'Greater Ferocious Mount':
    'Section=combat ' +
    'Note="Can give active rage power benefits to mount when mounted during rage"',
  'Ferocious Trample':
    'Section=combat ' +
    'Note="Mount trample inflicts 1d8 HP, or 2d6 HP or 2d8 HP for a Large or Huge mount, plus 1.5 x the mount\'s Strength modifier (save Reflex DC %{10+levels.Barbarian//2} + the mount\'s Strength modifier half) during rage"',
  'Greater Ferocious Trample':
    'Section=combat ' +
    'Note="Mount can trample targets of same size, and can Overrun a trample target that fails or forgoes its save, during rage"',
  'Fiend Totem':
    'Section=combat ' +
    'Note="Successful foe melee attacks inflict 1d6 HP piercing on the attacker during rage"',
  'Greater Fiend Totem':
    'Section=combat ' +
    'Note="During rage, adjacent good creatures suffer 2d6 HP slashing and shaken, and adjacent neutral creatures suffer shaken"',
  'Lesser Fiend Totem':
    'Section=combat ' +
    'Note="Gore inflicts 1d%{size==\'Small\'?6:8}%{strengthModifier>0?\'+\'+strengthModifier:strengthModifier<0?strengthModifier:\'\'} HP during rage"',
  'Flesh Wound':
    'Section=combat ' +
    'Note="Can reduce the damage from an attack by half and make it nonlethal with a successful DC damage Fortitude save once per rage"',
  'Good For What Ails You':
    'Section=combat ' +
    'Note="Drinking alcohol gives an additional save vs. blinded, confused, dazzled, deafened, exhausted, fatigued, frightened, nauseated, panicked, poisoned, shaken, or sickened during rage"',
  'Ground Breaker':
    'Section=combat ' +
    'Note="Striking the ground and overcoming its hardness inflicts knocked prone on adjacent creatures (save Reflex DC 15 negates) and creates difficult terrain  once per rage"',
  'Guarded Life':
    'Section=combat ' +
    'Note="Stabilizes automatically and converts %{ragePowerLevel} HP damage to nonlethal when taken to negative hit points during rage"',
  'Hurling':'Section=combat Note="Has increased Lesser Hurling effects"',
  'Greater Hurling':
    'Section=combat Note="Has increased Lesser Hurling effects"',
  'Lesser Hurling':
    'Section=combat ' +
    'Note="During rage, can use a full-round action to throw a %{size==\'Small\'?\'Tiny\':size==\'Medium\':\'Small\':\'Medium\'} object with two hands, or a %{size==\'Small\':\'Diminutive\':size==\'Medium\'?\'Tiny\':\'Small\'} object with one, for a R10\' ranged touch attack that inflicts 1d6%{strengthModifier>1?\'+\'+strengthModifier:strengthModifier<0?strengthModifier:\'\'} HP, or half as much damage if the object is made from lighter materials (save DC Reflex %{10+levels.Barbarian//2+strengthModifier} half)%{combatNotes.hurling?\'; can increase the range to \'+(combatNotes.greaterHurling?\\"30\'\\":\\"20\'\\")+\' or the size of the object by \'+(combatNotes.greaterHurling?\'2 size categories\':\'1 size category\'):\'\'}"',
  'Hurling Charge':
    'Section=combat ' +
    'Note="Can make a +2 thrown attack while making a 20\' charge attack, which also gains a +2 bonus, during rage"',
  'Inspire Ferocity':
    'Section=combat ' +
    'Note="R30\' Can use a move action to share Reckless Abandon with allies for %{charismaModifier>?1} rd during rage"',
  'Knockdown':
    'Section=combat ' +
    'Note="Can make a Trip attack that inflicts %{strengthModifier} HP and knocks prone without provoking AOO once per rage"',
  'Liquid Courage':
    'Section=save ' +
    'Note="Alcohol gives +1 per drink (maximum +%{ragePowerLevel//4}) vs. mind-affecting effects during rage"',
  'Overbearing Advance':
    'Section=combat ' +
    'Note="Successful Overruns inflict %{strengthModifier} HP during rage"',
  'Overbearing Onslaught':
    'Section=combat ' +
    'Note="Can make more than 1 Overrun attempt per rd during rage, suffering -2 CMB on each after the first"',
  'Reckless Abandon':
    'Section=combat ' +
    'Note="Can suffer up to -%{ragePowerLevel//4+1} Armor Class to gain an equal attack bonus during rage"',
  'Roaring Drunk':
    'Section=combat,skill ' +
    'Note=' +
      '"Alcohol gives +1 per drink (maximum +%{ragePowerLevel//4}) to feat effect DCs during rage",' +
      '"Alcohol gives +1 per drink (maximum +%{ragePowerLevel//4}) Intimidate during rage"',
  'Smasher':
    'Section=combat ' +
    'Note="Can ignore hardness when attacking an object once per rage"',
  'Spirit Steed':
    'Section=combat ' +
    'Note="Mount gains DR %{ragePowerLevel//2}/magic, and its natural weapons count as magic for overcoming DR, during rage"',
  'Spirit Totem':
    'Section=combat ' +
    'Note="Adjacent spirits inflict a 20% miss chance on foes\' ranged and non-adjacent attacks during rage"',
  'Greater Spirit Totem':
    'Section=combat ' +
    'Note="During rage, adjacent spirits inflict 1d8 HP negative energy on foes and can make a R15\' +%{baseAttack+charismaModifier} attack that inflicts 1d6 HP negative energy"',
  'Lesser Spirit Totem':
    'Section=combat ' +
    'Note="Adjacent spirits\' +%{baseAttack+charismaModifier} attack inflicts 1d4+%{charismaModifier} HP negative energy once per rd during rage"',
  'Staggering Drunk':
    'Section=combat ' +
    'Note="Alcohol gives +1 Armor Class per drink (maximum +%{ragePowerLevel//4}) vs. AOO during rage"',
  'Witch Hunter':
    'Section=combat ' +
    'Note="Inflicts +%{ragePowerLevel//4+1} HP vs. creatures with spells or spell-like abilities during rage"',
  // Breaker
  'Battle Scavenger':
    'Section=combat ' +
    'Note="Suffers no attack penalty and gains +%{levels.Barbarian//3} damage when using improvised or broken weapons"',
  'Destructive':
    'Section=combat ' +
    'Note="+%{levels.Barbarian//2>?1} damage vs. objects and with Sunder"',
  // Brutal Pugilist
  'Improved Savage Grapple':
    'Section=combat,combat ' +
    'Note=' +
      '"Has increased Savage Grapple effects",' +
      '"Treated as one size larger for foe grab and swallow grapple attempts"',
  'Pit Fighter':
    'Section=combat ' +
    'Note="+%{armor==\'None\'?2:1} CMB or CMD on %{levels.Barbarian//3} chosen combat maneuver%{levels.Barbarian>5?\'s\':\'\'}"',
  'Savage Grapple':
   'Section=combat ' +
   'Note="Suffers %{combatNotes.improvedSavageGrapple?\'no\':\'half the normal\'} penalties to Dexterity, attacks, and combat maneuvers from being grappled/Can always take an AOO vs. a grapple attempt, and a hit gives +2 CMD vs. the grapple"',
  // Drunken Brute
  'Raging Drunk':
    'Section=combat ' +
    'Note="Can use a move action to drink alcohol or a potion without provoking AOO during rage; alcohol extends the rage for 1 rd and inflicts nauseated for 1 rd after the rage ends (Internal Fortitude negates the nausea)"',
  // Elemental Kin
  'Elemental Fury':
    'Section=combat ' +
    'Note="Each foe attack that inflicts at least %{levels.Barbarian} HP energy increases the maximum rage rd for that day by 1 (maximum increase %{levels.Barbarian//3} rd)"',
  // Hurler
  'Skilled Thrower':
    'Section=combat Note="+10\' range for thrown weapons and objects"',
  // Invulnerable Rager
  'Extreme Endurance':
    'Section=save ' +
    'Note="Has resistance %{(levels.Barbarian-3)//3} to a choice of cold or fire, which allows remaining comfortable to cold down to -50F or heat up to 140F"', 
  'Invulnerability':
    'Section=combat,combat ' +
    'Note=' +
      '"Has DR %V/-",' +
      '"Has DR %V/- vs. nonlethal"',
  // Mounted Fury
  'Bestial Mount':
    'Section=companion,feature ' +
    'Note=' +
      '"Mount gains +2 Strength during rage",' +
      '"Has the Animal Companion feature with mount"',
  'Fast Rider':'Section=companion Note="Mount gains +10\' Speed"',
  // Savage Barbarian
  'Naked Courage':
    'Section=combat,save ' +
    'Note=' +
      '"+%V dodge bonus to Armor Class in no armor",' +
      '"+%{(levels.Barbarian+3)//6} vs. fear in no armor"',
  'Natural Toughness':
    'Section=combat Note="+%V natural armor bonus to Armor Class in no armor"',
  // Superstitious
  'Keen Senses (Barbarian)':
    'Section=feature ' +
    'Note="Has the Low-Light Vision feature (x3 distance if already present)%{levels.Barbarian>9?(levels.Barbarian<13?\' and\':\',\')+\\" +60\' Darkvision\\":\'\'}%{levels.Barbarian>12?(levels.Barbarian<16?\', and\':\',\')+\' the Scent feature\':\'\'}%{levels.Barbarian>15?(levels.Barbarian<19?\', and\':\',\')+\\" 30\' Blindsense\\":\'\'}%{levels.Barbarian>18?\\", and 30\' Blindsight\\":\'\'}"',
  'Sixth Sense':
    'Section=combat,combat ' +
    'Note=' +
      '"+%V Initiative",' +
      '"+%{levels.Barbarian//3} insight bonus to Armor Class during surprise rd"',
  // Totem Warrior

  // Bard
  // Arcane Duelist
  'Arcane Armor':
    'Section=combat,magic ' +
    'Note=' +
      '"Has Medium%V Armor Proficiency",' +
      '"Suffers no arcane spell failure in %V armor"',
  'Arcane Bond (Bard)':
    'Section=magic ' +
    'Note="Can cast a known spell through a bonded object once per day"',
  'Arcane Strike':Pathfinder.FEATURES['Arcane Strike'],
  'Bladethirst':
    'Section=skill ' +
    'Note="R30\' Can use Bardic Performance to give a weapon or a collection of 50 pieces of ammunition %{levels.Bard>8?(levels.Bard-3)//3+\' choices\':\' a choice\'} of a +1 enhancement bonus (+5 maximum) or a <i>defending</i>, <i>distance</i>, <i>ghost touch</i>, <i>keen</i>, <i>mighty cleaving</i>, <i>returning</i>, <i>shock</i>, <i>shocking burst</i>, <i>seeking</i>, <i>speed</i>, or <i>wounding</i> property; only +1 or better weapons can be given a property"',
  'Mass Bladethirst':
    'Section=skill ' +
    'Note="R30\' Can use Bardic Performance to give an enhancement bonus to the weapons of multiple allies: +4 to 2 allies, +3 to 3 allies, +2 to 4 allies, or +1 to 5 or more allies"',
  'Rallying Cry':
    'Section=skill ' +
    'Note="R30\' Can use Bardic Performance to make Intimidate checks each rd that allies can use for saves vs. fear and despair"',
  // Archivist
  'Jack-Of-All-Trades':Pathfinder.FEATURES['Jack-Of-All-Trades'],
  'Lamentable Belaborment':
    'Section=skill ' +
    'Note="Can use Bardic Performance to inflict a choice of %{skillNotes.pedanticLecture?\'sleep, dazed,\':\'dazed\'} or confused on %{skillNotes.pedanticLecture?\'fascinated targets\':\'a fascinated target\'} (save Will DC %{10+levels.Bard//2+charismaModifier} negates for 24 hr); damage to a target ends"',
  'Lore Master':Pathfinder.FEATURES['Lore Master'],
  'Magic Lore':
    'Section=save,skill ' +
    'Note=' +
      '"+4 vs. magical traps and language- and symbol-based effects",' +
      '"+%{levels.Bard//2} Spellcraft to identify items and decipher scrolls and can take 10 on the checks/Can use Disable Device on magical traps"',
  'Naturalist':
    'Section=skill ' +
    'Note="R30\' Can use Bardic Performance to give allies a +%{(levels.Bard+5)//6} insight bonus to Armor Class, attacks, and saves vs. the abilities of creatures identified with a Knowledge check"',
  'Pedantic Lecture':
    'Section=skill Note="Has increased Lamentable Belaborment effects"',
  'Probable Path':
    'Section=feature ' +
    'Note="Can take 10 on any d20 roll %{levels.Bard>12?(levels.Bard-7)//3+\' times\':\'once\'} per day"',
  // Court Bard
  'Glorious Epic':
    'Section=magic ' +
    'Note="R30\' Can use Bardic Performance to make foes flat-footed (save Will DC %{10+levels.Bard//2+charismaModifier} negates for 24 hr)"',
  'Heraldic Expertise':
    'Section=skill,skill ' +
    'Note=' +
      '"+%V Diplomacy/+%V Knowledge (History)/+%V Knowledge (Local)/+%V Knowledge (Nobility)",' +
      '"Can reroll Diplomacy, Knowledge (History), Knowledge (Local), or Knowledge (Nobility) %{levels.Bard>4?1+levels.Bard//5+\' times\':\'once\'} per day"',
  'Mockery':
    'Section=skill ' +
    'Note="Can use Bardic Performance to inflict -%{(levels.Bard+5)//4>?2} on the target\'s Charisma and Charisma-based skill checks"',
  'Satire':
    'Section=combat ' +
    'Note="Can use Bardic Performance to inflict on foes within hearing -%{(levels.Bard+7)//6} on attacks, damage, and saves vs. fear and charm"',
  'Scandal':
    'Section=magic ' +
    'Note="R30\' Can use Bardic Performance to inflict <i>Song Of Discord</i> effects on foes (save Will DC %{10+levels.Bard//2+charismaModifier} negates for 24 hr)" ' +
    'Spells="Song Of Discord" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Bard',
  'Wide Audience':
    'Section=skill ' +
    'Note="Can have Bardic Performance area effects affect a %{60+(levels.Bard-5)//5*20}\' cone or a %{30+(levels.Bard-5)//5*10}\' radius and multiple-target effects affect +%{(levels.Bard-5)//5} targets"',
  // Detective
  'Arcane Insight':
    'Section=magic,save,skill ' +
    'Note=' +
      '"+4 caster level to overcome protection vs. divination",' +
      '"+4 vs. illusions",' +
      '"Can find and disable magical traps/+4 vs. disguises"',
  'Arcane Investigation':'Section=magic Note="Has access to additional spells"',
  'Careful Teamwork':
    'Section=skill ' +
    'Note="R30\' Can use a 3 rd Bardic Performance to give allies +%{(levels.Bard+7)//6} Initiative, Perception, Disable Device, Reflex saves, Armor Class vs. traps, and flat-footed Armor Class for 1 hr"',
  'Eye For Detail':
    'Section=skill,skill ' +
    'Note=' +
      '"+%V Knowledge (Local)/+%V Perception/+%V Sense Motive",' +
      '"+%V Diplomacy to gather information"',
  'Show Yourselves':
    'Section=skill ' +
    'Note="R30\' Can use Bardic Performance to compel foes to reveal themselves (save Will DC %{10+levels.Bard//2+charismaModifier} negates) and to prevent them from attacking until fully revealed; attacking a foe ends the effect"',
  'True Confession':
    'Section=skill ' +
    'Note="Can use a %{levels.Bard>=20?1:levels.Bard>=15?2:3} rd Bardic Performance and a successful Sense Motive to cause the target to reveal a lie, charm, or compulsion (save Will DC %{10+levels.Bard//2+charismaModifier} negates for 24 hr) and to give the target a new save vs. an existing magical charm or compulsion"',
  // Magician
  // Arcane Bond (Bard) as above
  'Dweomercraft':
    'Section=skill ' +
    'Note="Can use Bardic Performance to give allies +%{(levels.Bard+7)//6} caster level checks, concentration, and spell attacks"',
  'Extended Performance':
    'Section=skill ' +
    'Note="Can use a swift action to expend a spell slot to extend Bardic Performance effects for 1 rd per spell level"',
  'Expanded Repertoire':
    'Section=magic ' +
    'Note="Knows %{(levels.Bard+2)//4} additional spell%{levels.Bard>5?\'s\':\'\'} taken from any arcane class"',
  'Improved Counterspell':Pathfinder.FEATURES['Improved Counterspell'],
  'Magical Talent':
    'Section=skill ' +
    'Note="+%V Knowledge (Arcana)/+%V Spellcraft/+%V Use Magic Device"',
  'Metamagic Mastery (Bard)':
    'Section=magic ' +
    'Note="Can end a Bardic Performance to apply a metamagic feat to a spell without extending its casting time"',
  'Spell Suppression':
    'Section=magic ' +
    'Note="Can use Bardic Performance to counter a Spellcraft-identified spell of a level equal to or less than the number of rd performing"',
  'Wand Mastery':
    'Section=magic ' +
    'Note="Uses self Charisma modifier to calculate the save DC of known spells cast from wands%{levels.Bard>=16?\' and self caster level to calculate their effects\':\'\'}"',
  // Sandman
  'Dramatic Subtext':
    'Section=magic ' +
    'Note="Can use a 2 rd Bardic Performance to cast a spell without visual or audible components (opposed Perception vs. Sleight Of Hand detects)"',
  'Greater Stealspell':
    'Section=magic ' +
    'Note="Successful Stealspell reveals the target\'s spells and any spell resistance; the spell to be stolen can be chosen after the reveal or can be replaced with stealing SR %{levels.Bard//2}"',
  'Mass Slumber Song':
    'Section=magic ' +
    'Note="R30\' Can use <i>Deep Slumber</i> effects on all fascinated targets (save Will DC %{10+levels.Bard//2+charismaModifier} negates)"',
  'Master Of Deception':
    'Section=skill,skill ' +
    'Note=' +
      '"+%V Bluff/+%V Sleight Of Hand/+%V Stealth",' +
      '"Can use Disable Device to disarm magical traps"',
  'Slumber Song':
    'Section=magic ' +
    'Note="Can use <i>Deep Slumber</i> without a HD limit or <i>Suggestion</i> effects on a fascinated target (save Will DC %{10+levels.Bard//2+charismaModifier} negates)" ' +
    'Spells="Deep Slumber","Suggestion" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Bard',
  'Sneak Attack':Pathfinder.FEATURES['Sneak Attack'],
  'Sneakspell':
    'Section=magic,skill ' +
    'Note=' +
      '"%{levels.Bard>=6?(levels.Bard>=14?\'+4\':\'+2\')+\' caster level vs. SR and \':\'\'}+%{(levels.Bard+6)//8} spell DC vs. foes who are denied their Dexterity bonus",' +
      '"+%{(levels.Bard+6)//8} Bardic Performance DC vs. foes who are denied their Dexterity bonus"',
  'Stealspell':
    'Section=magic ' +
    'Note="Touch attack during a Bardic Performance transfers a spell from the target to self (save Will DC %{10+levels.Bard//2+charismaModifier} negates) for the duration of the performance; the spell can be chosen (in which case the performance ends if the target doesn\'t know the spell) or selected randomly from the target\'s available spells"',
  'Spell Catching':
    'Section=magic ' +
    'Note="Successful save and caster level check (DC 10 + foe caster level) negates a targeted foe spell vs. self and allows immediately recasting that spell or a known spell of equal or lower level; this costs Bardic Performance rds equal to the foe\'s spell level"',
  'Trap Sense':Pathfinder.FEATURES['Trap Sense'],
  // Savage Skald
  'Battle Song':'Section=magic Note="Has increased Incite Rage effects"',
  'Berserkergang':
    'Section=skill ' +
    'Note="Can use Bardic Performance to suppress pain, stunning, and fear effects and give DR 5/- to %{levels.bard>14?(levels.Bard-9)//3+\' targets\':\'a target\'}"',
  'Incite Rage':
    'Section=magic ' +
    'Note="R30\' Can use Bardic Performance to give %{magicNotes.battleSong?\'all allies or \':\'\'}a target <i>Rage</i> effects (save Will DC %{10+levels.Bard//2+charismaModifier} negates for 24 hr) until the end of the performance" ' +
    'Spells="Rage" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=casterLevels.Bard',
  'Inspiring Blow':
    'Section=combat ' +
    'Note="Can use Bardic Performance following a critical hit to give%{charismaModifier>0?\' self \'+charismaModifier+\' temporary hit points until the end of the performance and\':\'\'} allies within 30\' +1 on their next attack before the start of the next turn"',
  'Song Of The Fallen':
    'Section=magic ' +
    'Note="Can use a 10 rd Bardic Performance to summon barbarian warriors as a %{levels.Bard>=19?\'iron\':levels.Bard>=16?\'bronze\':levels.Bard>=13?\'brass\':\'silver\'} <i>horn of Valhalla</i> until the end of the performance"',
  // Sea Singer
  'Call The Storm':
    'Section=magic ' +
    'Note="Can use Bardic Performance to use <i>Control Water</i>, <i>Control Weather</i>, <i>Control Winds</i>, or <i>Storm Of Vengeance</i> effects; effects begin after performing for 1 rd per spell level and continue up to the spell\'s normal duration or until the performance ends" ' +
    'Spells=' +
      '"Control Water","Control Weather","Control Winds","Storm Of Vengeance" '+
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Bard',
  'Familiar':Pathfinder.FEATURES.Familiar,
  'Sea Legs':
    'Section=combat,save ' +
    'Note=' +
      '"+2 CMD vs. Grapple, Overrun, and Trip",' +
      '"+4 vs. air or water effects that cause a slip, a trip, or knocked prone"',
  'Sea Shanty':
    'Section=skill ' +
    'Note="R30\' Can use Bardic Performance to allow Allies to use self Perform check to save vs. exhausted, fatigued, nauseated, or sickened"',
  'Still Water':
    'Section=skill ' +
    'Note="R30\' Can use Bardic Performance to give listeners -%{levels.Bard} DC (minimum 10) for Profession (Sailor), Swim, and Acrobatics and Climb aboard a ship; a 10 rd performance extends the effect to 1 hr"',
  'Whistle The Wind':
   'Section=magic ' +
   'Note="Can use Bardic Performance to use <i>Gust Of Wind</i> effects; a 5 rd performance extends the effect to 1 min" ' +
   'Spells="Gust Of Wind" ' +
   'SpellAbility=Charisma ' +
   'SpellLevel=levels.Bard',
  'World Traveler':
    'Section=skill,skill ' +
    'Note=' +
      '"+%V Knowledge (Geography)/+%V Knowledge (Local)/+%V Knowledge (Nature)/+%V Linguistics",' +
      '"Can reroll Knowledge (Geography), Knowledge (Local), Knowledge (Nature), or Linguistics %{levels.Bard>4?(levels.Bard+5)//5+\' times\':\'once\'} per day"',
  // Street Performer
  'Disappearing Act':
    'Section=skill ' +
    'Note="R30\' Can use Bardic Performance to cause creatures to overlook %{levels.Bard>5?(levels.Bard+7)//6+\' allies\':\'an ally\'} (save Will DC %{10+levels.Bard//2+charismaModifier} negates); an ally attack %{skillNotes.slipThroughTheCrowd?\' gives its target a new save\':\'ends\'}"',
  'Gladhanding':
    'Section=skill ' +
    'Note="Receives double the normal pay from performing/Can use Bluff to improve a target\'s attitude for 1 min; it becomes 1 step worse afterward"',
  'Harmless Performer':
    'Section=combat ' +
    'Note="Can use Bardic Performance to negate an attack on self (save Will DC %{10+levels.Bard//2+charismaModifier} negates; a DC %{10+levels.Bard//2+charismaModifier} concentration check allows the foe to redirect a targeted spell)"',
  'Madcap Prank':
    'Section=combat ' +
    'Note="R30\' Can use Bardic Performance to inflict on a target a random choice of blinded, dazzled, deafened, entangled, prone, or nauseated (save Reflex DC %{10+levels.Bard//2+charismaModifier} negates) for 1 rd"',
  'Quick Change':
    'Section=skill ' +
    'Note="Can don a disguise as a standard action, suffering -5 on the check/Can use Bluff as a swift action to create a diversion to hide/Can take 10 on Bluff and Disguise and can take 20 %{levels.Bard>10?(levels.Bard+1)//6+\' times\':\'once\'} per day"',
  'Slip Through The Crowd':
    'Section=skill Note="Has increased Disappearing Act effects"',
  'Streetwise':
    'Section=skill,skill ' +
    'Note=' +
      '"+%V Bluff/+%V Disguise/+%V Knowledge (Local)/+%V Sleight Of Hand",' +
      '"+%{skillNotes.streetwise} Diplomacy to influence crowds or gather information)/+%{skillNotes.streetwise} Intimidate to influence crowds"',

  // Cleric
  // Agathion Subdomain
  'Protective Aura':
    'Section=magic ' +
    'Note="Can give allies within 30\' a +2 deflection bonus to Armor Class, +2 saves, and <i>Protection From Evil</i> effects for %{levels.Cleric} rd per day" ' +
    'Spells="Protection From Evil" ' +
    'SpellAbility=Wisdom ' +
    'SpellLevel=casterLevels.Agathion',
  // Ancestors Subdomain
  'Speak With Dead':
    'Section=magic ' +
    'Note="Can use <i>Speak With Dead</i> effects, receiving an answer to 1 question with no saving throw, %{levels.Cleric} times per day" ' +
    'Spells="Speak With Dead" ' +
    'SpellAbility=Wisdom ' +
    'SpellLevel=casterLevels.Ancestors',
  // Arcane Subdomain
  'Arcane Beacon':
    'Section=magic ' +
    'Note="Can give arcane casters within 15\' a choice of +1 caster level or +1 spell DC for 1 rd %{3+wisdomModifier} times per day"',
  // Archon Subdomain
  'Aura Of Menace':
    'Section=magic ' +
    'Note="Can inflict on foes within 30\' -2 Armor Class, attacks, and saves for %{levels.Cleric} rd per day"',
  // Ash Subdomain
  'Wall Of Ashes':
    'Section=magic ' +
    'Note="R100\' 20\'x%{levels.Cleric*10}\' ash wall blocks sight, blinds those passing through it for 1d4 rd (save Fortitude DC %{10+levels.Cleric//2+wisdomModifier} negates), and reveals adjacent invisible creatures for %{levels.Cleric} min per day"',
  // Azata Subdomain
  "Elysium's Call":
    'Section=magic ' +
    'Note="Touch gives a set of benefits that last for %{levels.Cleric//2>?1} rd: rerolls on failed saves vs. charm and compulsion effects, +2 saves vs. charm and compulsion, +2 CMB to escape grapples, and the ability to move normally through 5\' of difficult terrain per rd; this touch can be used for %{wisdomModifier+3} rd per day"',
  // Blood Subdomain
  'Wounding Blade':
    'Section=magic ' +
    'Note="Touched weapon inflicts 1 HP bleed per rd for %{levels.Cleric//2} rd (a DC 15 Heal check or a healing effect ends) %{levels.Cleric>11?(levels.Cleric-4)//4+\' times\':\'once\'} per day"',
  // Catastrophe Subdomain
  'Deadly Weather':
    'Section=magic ' +
    'Note="%{levels.Cleric*5}\' radius creates a choice of rain (inflicts -4 Perception and ranged attacks), winds (inflicts -8 Fly and ranged attacks), snow (inflicts difficult terrain), or <i>Call Lightning</i> effects for %{levels.Cleric} rd per day" ' +
    'Spells="Call Lightning" ' +
    'SpellAbility=Wisdom ' +
    'SpellLevel=casterLevels.Catastrophe',
  // Caves Subdomain
  'Tunnel Runner':
    'Section=feature ' +
    'Note="Gives self <i>Spider Climb</i> on stone surfaces, +60\' Darkvision, +%{levels.Cleric} Stealth underground, and +%{wisdomModifier} Initiative underground for %{levels.Cleric} min per day" ' +
    'Spells="Spider Climb" ' +
    'SpellAbility=Wisdom ' +
    'SpellLevel=casterLevels.Caves',
  // Cloud Subdomain
  'Thundercloud':
    'Section=magic ' +
    'Note="R%{levels.Cleric*10+100}\' Creates a 20\' radius, 20\' high cylinder of fog that can be moved 30\' per rd, obscures vision, giving a 20% miss chance on attacks within 5\' and a 50% miss chance on more distant attacks, and inflicts deafened and 2d6 HP electricity each rd, for %{levels.Cleric} rd per day"',
  // Construct Subdomain
  'Animate Servant':
    'Section=magic ' +
    'Note="Can use <i>Animate Object</i> effects %{levels.Cleric>11?(levels.Cleric-4)//4+\' times\':\'once\'} per day" ' +
    'Spells="Animate Objects" ' +
    'SpellAbility=Wisdom ' +
    'SpellLevel=casterLevels.Construct',
  // Curse Subdomain
  'Malign Eye':
    'Section=magic ' +
    'Note="R30\' Inflicts -2 saves vs. self spells on the target for 1 min or until it hits self with an attack %{wisdomModifier+3} times per day"',
  // Daemon Subdomain
  'Whispering Evil':
    'Section=magic ' +
    'Note="Fascinates foes within 30\' (save Will DC %{10+levels.Cleric//2+wisdomModifier} negates) for %{levels.Cleric} rd per day"',
  // Day Subdomain
  "Day's Resurgence":
    'Section=magic ' +
    'Note="10 minute process gives the target the benefits of 8 hrs rest and an additional daily save vs. ongoing effects %{levels.Cleric>11?(levels.Cleric-6)//2+\' times\':\'once\'} per day"',
  // Decay Subdomain
  'Aura Of Decay':
    'Section=combat ' +
    'Note="30\' radius inflicts -1 Strength and 1d6 HP, or 2d6 HP on plant creatures, each rd for %{levels.Cleric} rd per day"',
  // Deception Subdomain
  'Deception Subdomain':Pathfinder.FEATURES['Trickery Domain'],
  'Sudden Shift':
    'Section=combat ' +
    'Note="After a missed foe melee attack, can teleport 10\' to a spot within the foe\'s reach %{wisdomModifier+3} times per day"',
  // Defense Subdomain
  'Defense Subdomain':Pathfinder.FEATURES['Protection Domain'],
  'Deflection Aura':
    'Section=combat ' +
    'Note="20\' radius gives allies a +2 deflection bonus to Armor Class and CMD for %{levels.Cleric} rd once per day"',
  // Demon Subdomain
  'Fury Of The Abyss':
    'Section=combat ' +
    'Note="Can use a swift action to gain +%{levels.Cleric//2>?1} attacks, damage, and combat maneuver checks for 1 rd, while suffering -2 Armor Class, %{wisdomModifier+3} times per day"',
  // Devil Subdomain
  "Hell's Corruption":
    'Section=combat ' +
    'Note="Touch inflicts -2 saves and worse of two rolls on opposed skill checks for %{levels.Cleric//2>?1} rd, %{wisdomModifier+3} times per day"',
  // Divine Subdomain
  'Divine Vessel':
    'Section=combat ' +
    'Note="Can use a swift action when a divine spell is cast on self to give allies within 15\' +2 on their first attack, skill check, or ability check during their next turn, %{wisdomModifier+3} times per day"',
  // Exploration Subdomain
  'Door Sight':
    'Section=magic ' +
    'Note="Concentration after 1 min of touching allows self to see through %{6+levels.Cleric}\\" of the touched surface for up to 10 min %{wisdomModifier+3} times per day"',
  'Exploration Subdomain':Pathfinder.FEATURES['Travel Domain'],
  // Family Subdomain
  'Binding Ties':
    'Section=magic ' +
    'Note="Touch transfers a chosen condition to self and gives the target immunity to it for %{levels.Cleric} rd %{wisdomModifier+3} times per day"',
  // Fate Subdomain
  'Tugging Strands':
    'Section=combat ' +
    'Note="Can force a target to reroll %{levels.Cleric>13?(levels.Cleric-2)//6+\' times\':\'once\'} per day"',
  // Feather Subdomain
  'Eyes Of The Hawk':
    'Section=combat,skill ' +
    'Note=' +
      '"+2 Initiative for the surprise rd",' +
      '"+%V Perception"',
  'Feather Subdomain':
    'Section=magic,skill ' +
    'Note=' +
      '"Casting flying spells on self improves maneuverability by 1 step",' +
      // hard-code inherited Animal Domain class skill
      '"Fly and Knowledge (Nature) are class skills"',
  // Ferocity Subdomain
  'Ferocious Strike':
    'Section=combat ' +
    'Note="Specified attack inflicts +%{levels.Cleric//2>?1} HP if it hits %{wisdomModifier+3} times per day"',
  // Freedom Subdomain
  "Liberty's Blessing":
    'Section=magic ' +
    'Note="Touch gives a save within 1 min to remove an existing spell or effect %{wisdomModifier+3} times per day"',
  // Fur Subdomain
  'Fur Subdomain':Pathfinder.FEATURES['Animal Domain'],
  "Predator's Grace":
    'Section=ability,feature ' +
    'Note=' +
      '"+%{10+levels.Cleric//5*5}\' Speed for 1 rd %{wisdomModifier+3} times per day",' +
      '"Gains the Low-Light Vision feature, or triple the range of existing Low-Light Vision, for 1 rd %{wisdomModifier+3} times per day"',
  // Growth Subdomain
  'Enlarge':
    'Section=magic ' +
    'Note="Can use <i>Enlarge Person</i> effects on self for 1 rd %{wisdomModifier+3} times per day" ' +
    'Spells="Enlarge Person" ' +
    'SpellAbility=Wisdom ' +
    'SpellLevel=levels.Cleric',
  // Heroism Subdomain
  'Aura Of Heroism':
    'Section=combat ' +
    'Note="Gives allies within 30\' +2 attack, saves, and skill checks for %{levels.Cleric} rd per day"',
  'Heroism Subdomain':Pathfinder.FEATURES['Glory Domain'],
  // Home Subdomain
  'Guarded Hearth':
    'Section=magic ' +
    'Note="10 min process gives targets in a %{levels.Cleric//2*5}\' radius notice of intruders and +%{wisdomModifier} attacks and saves for %{levels.Cleric} hr once per day"',
  // Honor Subdomain
  'Honor Bound':
    'Section=magic ' +
    'Note="Touch gives additional saves vs. existing charm and compulsion effects %{wisdomModifier+3} times per day"',
  'Honor Subdomain':Pathfinder.FEATURES['Glory Domain'],
  // Ice Subdomain
  'Body Of Ice':
    'Section=save ' +
    'Note="Can suffer double damage from fire to gain immunity to cold and DR 5/- for %{levels.Cleric} rd per day"',
  // Inevitable Subdomain
  'Command':
    'Section=magic ' +
    'Note="Can use <i>Command</i> effects (save Will DC %{10+levels.Cleric//2+wisdomModifier} negates) once per target per day %{wisdomModifier+3} times per day" ' +
    'Spells=Command ' +
    'SpellAbility=Wisdom ' +
    'SpellLevel=casterLevels.Inevitable',
  // Insanity Subdomain
  'Insane Focus':
    'Section=magic ' +
    'Note="Touch gives +4 saves vs. mind-affecting effects and immunity to confusion for 1 min %{wisdomModifier+3} times per day; if the target fails such a save, the effect ends and the target suffers confusion for 1 rd"',
  // Language Subdomain
  'Language Subdomain':Pathfinder.FEATURES['Rune Domain'],
  'Rune Shift':
    'Section=magic Note="R30\' Can move a blast rune to an adjacent square"',
  // Leadership Subdomain
  'Inspiring Command (Cleric)':
    'Section=combat ' +
    'Note="Gives %{levels.Cleric>3?levels.Cleric//3+1+\' allies\':\'an ally\'} within 30\' a +2 insight bonus to attacks, Armor Class, CMD, and skill checks for 1 rd"',
  // Light Subdomain
  'Blinding Flash':
    'Section=magic ' +
    'Note="Dazzles creatures within 20\' for %{levels.Cleric//2>?1} rd, also blinding those with up to %{levels.Cleric-1} HD for 1d4 rd (save Fortitude DC %{10+levels.Cleric//2+wisdomModifier} negates), %{wisdomModifier+3} times per day"',
  // Loss Subdomain
  'Aura Of Forgetfulness':
    'Section=magic ' +
    'Note="Targets within 30\' have no memory of time spent in that area (save Will DC %{10+levels.Cleric//2+wisdomModifier} negates) and lose 1 spell slot per rd, working upward from level 1 (save Will DC %{10+levels.Cleric//2+wisdomModifier} negates; additional saves each rd end) for %{levels.Cleric} rd per day"',
  'Loss Subdomain':Pathfinder.FEATURES['Darkness Domain'],
  // Love Subdomain
  'Adoration':
    'Section=combat ' +
    'Note="Can force a foe to forgo an attack on self (save Will DC %{10+levels.Cleric//2+wisdomModifier} negates) %{wisdomModifier+3} times per day"',
  // Lust Subdomain
  'Anything To Please':
    'Section=magic ' +
    'Note="R30\' Target attempts to please self (save Will DC %{10+levels.Cleric//2+wisdomModifier} negates) %{levels.Cleric>11?(levels.Cleric-4)//4+\' times\':\'once\'} per day"',
  // Martyr Subdomain
  'Sacrificial Bond':
    'Section=combat ' +
    'Note="R30\' Can transfer an ally\'s damage and negative effects from an attack to self %{levels.Cleric>13?(levels.Cleric-2)//6+\' times\':\'once\'} per day"',
  // Memory Subdomain
  'Memory Subdomain':Pathfinder.FEATURES['Knowledge Domain'],
  'Recall':
    'Section=skill ' +
    'Note="Touch gives a +%{wisdomModifier} Knowledge reroll %{wisdomModifier+3} times per day"',
  // Metal Subdomain
  'Metal Fist':
    'Section=combat ' +
    'Note="Each fist inflicts 1d6+%{strengthModifier} HP, ignoring hardness 10 and provoking no AOO, for 1 rd %{wisdomModifier+3} times per day"',
  // Murder Subdomain
  'Killing Blow':
    'Section=combat ' +
    'Note="Critical hit inflicts %{levels.Cleric//2} HP bleed %{levels.Cleric>11?(levels.Cleric-4)//4+\' times\':\'once\'} per day"',
  // Night Subdomain
  'Night Hunter':
    'Section=feature ' +
    'Note="Can become invisible to normal vision in dim light or darkness for %{levels.Cleric//2>?1} rd %{wisdomModifier+3} times per day"',
  'Night Subdomain':Pathfinder.FEATURES['Darkness Domain'],
  // Nightmare Subdomain
  'Fearful Touch':
    'Section=combat ' +
    'Note="Touch inflicts -2 attacks on self, loss of fear immunity, and -%{levels.Cleric//2>?1} saves vs. fear for 1 rd, %{wisdomModifier+3} times per day"',
  // Oceans Subdomain
  'Surge':
    'Section=combat ' +
    'Note="Conjured wave inflicts a +%{levels.Cleric+wisdomModifier} CMB Bull Rush or Drag %{wisdomModifier+3} times per day"',
  // Protean Subdomain
  'Aura Of Chaos':
    'Section=combat ' +
    'Note="30\' emanation randomizes foe actions (save Will DC %{10+levels.Cleric//2+wisdomModifier} negates) for %{levels.Cleric} rd per day"',
  // Purity Subdomain
  'Purifying Touch':
    'Section=magic ' +
    'Note="Touch gives additional saves vs. existing effects %{levels.Cleric>13?(levels.Cleric-2)//6+\' times\':\'once\'} per day"',
  'Purity Subdomain':Pathfinder.FEATURES['Protection Domain'],
  // Rage Subdomain
  'Rage (Cleric)':
    'Section=combat ' +
    'Note="Gains +4 Strength, +4 Constitution, +2 Will, -2 Armor Class and %{levels.Cleric<12?1:levels.Cleric<16?2:3} rage power%{levels.Cleric>11?\'s\':\'\'} for %{levels.Cleric} rd per day"',
  // Resolve Subdomain
  'Bestow Resolve':
    'Section=magic ' +
    'Note="R20\' Can give allies %{levels.Cleric+wisdomModifier} temporary hit points for 1 min %{levels.Cleric>11?(levels.Cleric-4)//4+\' times\':\'once\'} per day"',
  // Restoration Subdomain
  'Restorative Touch':
    'Section=magic ' +
    'Note="Touch removes a choice of dazed, fatigued, shaken, sickened, or staggered %{wisdomModifier+3} times per day"',
  // Resurrection Subdomain
  'Gift Of Life':
    'Section=magic ' +
    'Note="Touch restores life and %{levels.Cleric//2} hit points for %{levels.Cleric} rd to a corpse dead up to 1 min %{levels.Cleric>11?(levels.Cleric-4)//4+\' times\':\'once\'} per day"',
  // Revolution Subdomain
  'Powerful Persuader':
    'Section=skill ' +
    'Note="Can take the higher of 2 Diplomacy or Intimidate rolls %{levels.Cleric>9?(levels.Cleric-6)//2+\' times\':\'once\'} per day"',
  // Seasons Subdomain
  'Untouched By The Seasons':
    'Section=magic ' +
    'Note="Touch gives <i>Endure Elements</i> effects for %{levels.Cleric} hr %{wisdomModifier+3} times per day" ' +
    'Spells="Endure Elements" ' +
    'SpellAbility=Wisdom ' +
    'SpellLevel=casterLevels.Seasons',
  // Smoke Subdomain
  'Cloud Of Smoke':
    'Section=magic ' +
    'Note="R30\' 5\' radius inflicts -2 attacks and Perception on those within plus for 1 rd after exiting and gives concealment %{wisdomModifier+3} times per day"',
  // Souls Subdomain
  'Touch The Spirit World':
    'Section=combat ' +
    'Note="Touched weapon inflicts half damage, or full damage for magic weapons, on incorporeal creatures for %{levels.Cleric} rd %{wisdomModifier+3} times per day"',
  // Storms Subdomain
  'Gale Aura':
    'Section=magic ' +
    'Note="30\' emanation inflicts loss of 5\' step, plus difficult terrain when approaching self, for %{levels.Cleric} rd per day"',
  // Tactics Subdomain
  'Seize The Initiative':
    'Section=magic ' +
    'Note="R30\' Can give an ally the better of 2 Initiative rolls %{wisdomModifier+3} times per day"',
  // Thievery Subdomain
  'Thief Of The Gods':
    'Section=skill ' +
    'Note="Can take higher of 2 Disable Device or Sleight Of Hand rolls %{levels.Cleric>9?(levels.Cleric-6)//2+\' times\':\'once\'} per day"',
  'Thievery Subdomain':Pathfinder.FEATURES['Trickery Domain'],
  // Thought Subdomain
  'Read Minds':
    'Section=magic ' +
    'Note="Can read the surface thoughts of creatures within 30\' (save Will DC %{10+levels.Cleric//2+wisdomModifier} negates) for %{levels.Cleric} rd per day"',
  'Thought Subdomain':Pathfinder.FEATURES['Knowledge Domain'],
  // Toil Subdomain
  'Aura Of Repetition':
    'Section=combat ' +
    'Note="Can force each foe within 30\' to repeat its previous action (save Will DC %{10+levels.Cleric//2+wisdomModifier} negates) for %{levels.Cleric} rd per day"',
  // Trade Subdomain
  'Silver-Tongued Haggler':
    'Section=skill ' +
    'Note="+%{levels.Cleric//2>?1} Bluff, Diplomacy, or Sense Motive %{wisdomModifier+3} times per day"',
  'Trade Subdomain':Pathfinder.FEATURES['Travel Domain'],
  // Undead Subdomain
  "Death's Kiss":
    'Section=magic ' +
    'Note="Touched creature responds to positive and negative energy heal and harm effects as if undead for %{levels.Cleric//2>?1} rd %{wisdomModifier+3} times per day"',
  // Wards Subdomain
  'Warding Rune':
    'Section=magic ' +
    'Note="Damage from a self blast rune prevents the target from attacking self (save Will DC %{10+levels.Cleric//2+wisdomModifier} negates) for %{levels.Cleric//2} rd %{levels.Cleric>11?(levels.Cleric-2)//6+\' times\':\'once\'} per day"',
  'Wards Subdomain':Pathfinder.FEATURES['Rune Domain'],
  // Wind Subdomain
  'Wind Blast':
    'Section=combat ' +
    'Note="30\' line inflicts a CMB +%{levels.Cleric+wisdomModifier} Bull Rush %{wisdomModifier+3} times per day"',

  // Druid
  // Aquatic Druid
  'Aquatic Adaptation (Druid)':
    'Section=ability,combat,skill ' +
    'Note=' +
      '"Cannot be tracked in aquatic terrain",' +
      '"+%{levels.Druid//2} Initiative in aquatic terrain",' +
      '"+%{levels.Druid//2} Knowledge (Geography), Perception, Stealth, Survival, and Swim in aquatic terrain"',
  'Aquatic Druid':
    'Section=skill ' +
    'Note="Wild Empathy works only with swimming and water creatures; it can be used with such creatures of any Intelligence"',
  'Deep Diver':
    'Section=combat,save ' +
    'Note=' +
      '"Has DR %{levels.Druid//2}/slashing or piercing, including vs. grappling and crushing damage",' +
      '"Has immunity to deep water pressure"',
  'Natural Swimmer':
    'Section=ability Note="Has a %{speed//(abilityNotes.seaborn?1:2)}\' Swim speed"',
  "Resist Ocean's Fury":
    'Section=save ' +
    'Note="+4 vs. water spells and the abilities of aquatic and water creatures"',
  'Seaborn':
    'Section=ability,feature,save ' +
    'Note=' +
      '"Has increased Natural Swimmer effects",' +
      '"Has the aquatic subtype and the amphibious trait",' +
      '"Remains comfortable down to -50F"',
  // Arctic Druid
  'Arctic Endurance':
    'Section=save,save ' +
    'Note=' +
      '"Has immunity to dazzled",' +
      '"Remains comfortable down to -50F"',
  'Arctic Native':
    'Section=ability,combat,skill ' +
    'Note=' +
      '"Cannot be tracked in cold or icy terrain",' +
      '"+%{levels.Druid//2} Initiative in cold or icy terrain",' +
      '"+%{levels.Druid//2} Knowledge (Geography), Perception, Stealth, and Survival in cold or icy terrain"',
  'Flurry Form':
    'Section=magic,skill ' +
    'Note=' +
      '"Can assume an insubstantial snow flurry form with a 10\' fly Speed at will",' +
      '"Transformation gives +%{levels.Druid} Stealth in cold terrain"',
  'Icewalking':
    'Section=ability,skill ' +
    'Note=' +
      '"Suffers no Speed penalty on ice or snow and does not break through snow crust or thin ice",' +
      '"Suffers no Acrobatics, Climb, or Stealth penalty from ice or snow"',
  'Snowcaster':
    'Section=feature,magic ' +
    'Note=' +
      '"Sees normally in snowstorms",' +
      '"Can prepare fire spells to inflict cold damage"',
  // Blight Druid
  'Blight Druid':
    'Section=feature ' +
    'Note="Must choose a Familiar or one of the Darkness, Death, or Destruction Domains for Nature Bond"',
  'Blightblooded':
    'Section=save Note="Has immunity to disease, sickened, and nauseated"',
  'Miasma':
    'Section=combat ' +
    'Note="Inflicts sickened on adjacent creatures (save Fortitude DC %{10+levels.Druid//2+wisdomModifier} negates for 24 hr) for 1 rd; animals, feys, and plants are instead nauseated for 1 rd, then sickened for 1 min"',
  'Plaguebearer':
    'Section=combat ' +
    'Note="Foe touch attacks, unarmed strikes, and natural weapon attacks inflict disease on the attacker (save Fortitude DC %{10+levels.Druid//2+wisdomModifier} negates for 24 hr)"',
  'Vermin Empathy':
    'Section=skill ' +
    'Note="Can make a +%{levels.Druid+charismaModifier} check to use Diplomacy actions with vermin, animals, and mindless undead animals, taking a -4 penalty with animals and undead who do not have a disease attack"',
  // Cave Druid
  'Cave Druid':
    'Section=feature,magic,skill ' +
    'Note=' +
      '"Can choose the Darkness Domain, but not the Air Domain or Weather Domain, for Nature Bond",' +
      '"Cannot Wild Shape into a plant creature%{levels.Druid>9?\'/Can Wild Shape into a \'+(levels.Druid<12?\'Small to Medium\':\'Tiny to Large\')+\' ooze with immunity to poison, sneak attack, and critical hits\':\'\'}",' +
      '"Can use Wild Empathy on oozes with a -4 penalty, but not on magical beasts"',
  'Cavesense':
    'Section=skill ' +
    'Note="Knowledge (Dungeoneering) is a class skill/Knowledge (Geography) is not a class skill/+2 Knowledge (Dungeoneering)/+2 Survival"',
  'Lightfoot':'Section=ability Note="Undetectable via Tremorsense"',
  'Resist Subterranean Corruption':
    'Section=save Note="+2 vs. the abilities of oozes and aberrations"',
  'Tunnelrunner':
    'Section=ability Note="Can move at full Speed through narrow passages"',
  // Desert Druid
  'Desert Druid':
    'Section=magic ' +
    'Note="Cannot Wild Shape into a plant creature%{levels.Druid>9?\'/Can Wild Shape into a \'+(levels.Druid<12?\'Small to Medium\':levels.Druid<14\'Tiny to Large\':\'Diminutive to Huge\')+\' vermin\':\'\'}"',
  'Desert Endurance':
    'Section=save ' +
    'Note="Remains comfortable to 140F and has a reduced need for food and drink"',
  'Desert Native':
    'Section=ability,combat,skill ' +
    'Note=' +
      '"Cannot be tracked in desert terrain",' +
      '"+%{levels.Druid//2} Initiative in desert terrain",' +
      '"+%{levels.Druid//2} Knowledge (Geography), Perception, Stealth, and Survival in desert terrain"',
  'Dunemeld':
    'Section=magic,skill ' +
    'Note=' +
      '"Can assume an insubstantial sand form with 10\' land and burrow Speeds at will",' +
      '"Transformation gives +%{levels.Druid} Stealth in desert terrain"',
  'Sandwalker':
    'Section=ability,skill ' +
    'Note=' +
      '"Suffers no Speed penalty in sandy or desert terrain",' +
      '"Suffers no Acrobatics or Stealth penalty in sandy or desert terrain"',
  'Shaded Vision':
    'Section=save,save ' +
    'Note=' +
      '"Has immunity to blinded and dazzled",' +
      '"+2 vs. gaze, figments, and patterns"',
  // Jungle Druid
  'Jungle Guardian':
    'Section=ability,combat,skill ' +
    'Note=' +
      '"Cannot be tracked in jungle terrain",' +
      '"+%{levels.Druid//2} Initiative in jungle terrain",' +
      '"+%{levels.Druid//2} Climb, Knowledge (Geography), Perception, Stealth, and Survival in jungle terrain"',
  'Torrid Endurance':
    'Section=save ' +
    'Note="Remains comfortable to 140F/+4 vs. disease and the exceptional abilities of animals and magical beasts"',
  'Verdant Sentinel':
    'Section=magic ' +
    'Note="Can cast <i>Tree Shape</i> at will" ' +
    'Spells="Tree Shape" ' +
    'SpellAbility=Wisdom ' +
    'SpellLevel=classLevel.Druid',
  // Mountain Druid
  'Mountain Druid':
    'Section=magic ' +
    'Note="Cannot Wild Shape into a plant creature%{levels.Druid>=12?\'/Can Wild Shape into a Large\'+(levels.Druid>15?\' or Huge\':\'\')+\' giant\':\'\'}"',
  'Mountain Stance':
    'Section=combat,save,save ' +
    'Note=' +
      '"+4 CMD vs. forced movement attempts",' +
      '"Has immunity to petrification",' +
      '"+4 vs. forced movement"',
  'Mountain Stone':
    'Section=magic Note="Can transform into a stone outcrop at will"',
  'Mountaineer':
    'Section=ability,combat,skill ' +
    'Note=' +
      '"Cannot be tracked in mountainous terrain",' +
      '"+%{levels.Druid//2} Initiative in mountainous terrain",' +
      '"+%{levels.Druid//2} Climb, Knowledge (Geography), Perception, Stealth, and Survival in mountainous terrain"',
  'Spire Walker':
    'Section=combat,save,save ' +
    'Note=' +
      '"Retains Dexterity bonus to Armor Class while climbing",' +
      '"Has immunity to altitude sickness",' +
      '"Remains comfortable to -50F"',
  'Sure-Footed (Druid)':
    'Section=ability,skill ' +
    'Note=' +
      '"Suffers no Speed penalty on slopes, rubble, or scree",' +
      '"Suffers no Acrobatics or Stealth penalty on slopes, rubble, or scree"',
  // Plains Druid
  'Canny Charger':
    'Section=combat ' +
    'Note="Can pass through allies\' squares and turn 90 degrees during a charge/+4 dodge bonus to Armor Class vs. enemy charge attacks/+4 damage with a readied action vs. a charging foe"',
  'Evasion':Pathfinder.FEATURES.Evasion,
  'Plains Traveler':
    'Section=ability,combat,skill ' +
    'Note=' +
      '"Cannot be tracked in plains terrain",' +
      '"+%{levels.Druid//2} Initiative in plains terrain",' +
      '"+%{levels.Druid//2} Knowledge (Geography), Perception, Stealth, and Survival in plains terrain"',
  'Run Like The Wind':
    'Section=ability,ability ' +
    'Note=' +
      '"+10\' Speed in light or no armor",' +
      '"Can run or ride at double speed for 1 rd once per hr"',
  'Savanna Ambush':
    'Section=combat,skill ' +
    'Note=' +
      '"Has concealment when prone in natural surroundings and can stand from prone during a surprise round as an immediate action",' +
      '"Suffers no Stealth penalty when unmoving while prone and a -5 penalty when crawling"',
  // Swamp Druid
  'Marshwight':
    'Section=ability,combat,skill ' +
    'Note=' +
      '"Cannot be tracked in swamp terrain",' +
      '"+%{levels.Druid//2} Initiative in swamp terrain",' +
      '"+%{levels.Druid//2} Knowledge (Geography), Perception, Stealth, Survival, and Swim in swamp terrain"',
  'Pond Scum':
    'Section=combat,save ' +
    'Note=' +
      '"Has DR %{levels.Druid//2}/- vs. swarms",' +
      '"+4 vs. disease and the abilities of monstrous humanoids"',
  'Slippery':
    'Section=magic ' +
    'Note="Has continuous <i>Freedom Of Movement</i> effects" ' +
    'Spells="Freedom Of Movement" ' +
    'SpellAbility=Wisdom ' +
    'SpellLevel=levels.Druid',
  'Swamp Strider':
    'Section=ability,skill ' +
    'Note=' +
      '"Suffers no Speed penalty in bogs or undergrowth",' +
      '"Suffers no Acrobatics or Stealth penalty in bogs or undergrowth"',
  // Urban Druid
  'Lorekeeper':
    'Section=skill ' +
    'Note="+2 Diplomacy/+2 Knowledge (History)/+2 Knowledge (Local)/+2 Knowledge (Nobility)/Diplomacy, Knowledge (History), Knowledge (Local), and Knowledge (Nobility) are class skills"',
  'Mental Strength':
    'Section=save Note="Has immunity to charm and compulsion"',
  'Resist Temptation':'Section=save Note="+2 vs. divinations and enchantments"',
  'Spontaneous Casting (Urban Druid)':
    'Section=magic Note="Can cast domain spells in place of prepared spells"',
  'Urban Druid':
    'Section=feature ' +
    'Note="Must choose one of the Charm, Community, Knowledge, Nobility, Protection, Repose, Rune, and Weather domains for Nature Bond"',
  // Animal Shaman
  'Bonus Feat (Animal Shaman)':'Section=feature Note="%V selections"',
  'Bear Totem':
    'Section=feature,magic,skill ' +
    'Note=' +
      '"Must choose a bear Animal Companion or one of the Animal, Earth, Protection, or Strength Domains for Nature Bond",' +
      '"+4 Wild Shape level when taking a bear form",' +
      '"+4 full-round Wild Empathy with bears and wolverines"',
  'Eagle Totem':
    'Section=feature,magic,skill ' +
    'Note=' +
      '"Must choose an eagle Animal Companion or one of the Air, Animal, Nobility, or Weather Domains for Nature Bond",' +
      '"+4 Wild Shape level when taking an eagle or roc form",' +
      '"+4 full-round Wild Empathy with birds"',
  'Lion Totem':
    'Section=feature,magic,skill ' +
    'Note=' +
      '"Must choose a lion Animal Companion or one of the Animal, Glory, Nobility, or Sun Domains for Nature Bond",' +
      '"+4 Wild Shape level when taking a feline form",' +
      '"+4 full-round Wild Empathy with felines"',
  'Serpent Totem':
    'Section=feature,magic,skill ' +
    'Note=' +
      '"Must choose a snake Animal Companion or one of the Animal, Charm, Trickery, or Water Domains for Nature Bond",' +
      '"+4 Wild Shape level when taking a snake form",' +
      '"+4 full-round Wild Empathy with reptiles"',
  'Totem Transformation (Bear)':
    'Section=magic ' +
    'Note="Can gain the ability to use <i>Speak With Animals</i> with mammals at will and one of: +10 Speed and +4 Swim; Low-Light Vision and Scent; a +2 natural armor bonus to Armor Class and Endurance; a 1d6 HP bite attack, 2 1d4 HP claw attacks, and a +2 grapple CMB, for %{levels.Druid} min per day"',
  'Totem Transformation (Eagle)':
    'Section=magic ' +
    'Note="Can gain the ability to use <i>Speak With Animals</i> with birds at will and one of: a 30\' fly Speed with average maneuverability; Low-Light Vision and +4 Perception; a 1d4 HP bite attack and 2 1d4 HP talon attacks, for %{levels.Druid} min per day"',
  'Totem Transformation (Lion)':
    'Section=magic ' +
    'Note="Can gain the ability to use <i>Speak With Animals</i> with felines at will and one of: +20 Speed; Low-Light Vision and Scent; a 1d4 HP bite attack, 2 1d4 HP claw attacks, a rake attack, and a +2 grapple CMB, for %{levels.Druid} min per day"',
  'Totem Transformation (Serpent)':
    'Section=magic ' +
    'Note="Can gain the ability to use <i>Speak With Animals</i> with reptiles at will and one of: 20\' climb and swim Speeds; a +2 natural armor bonus to Armor Class; Low-Light Vision and Scent; a +2 grapple CMB and a poison bite attack that inflicts 1d4 HP plus 1 point of Constitution damage per rd for 6 rd (save Fortitude DC %{10+levels.Druid//2+wisdomModifier} ends), for %{levels.Druid} min per day"',
  'Totem Transformation (Wolf)':
    'Section=magic ' +
    'Note="Can gain the ability to use <i>Speak With Animals</i> with canines at will and one of: +20 speed; Low-Light Vision, Scent, and +4 Survival to track via scent; 1d4 HP bite attack that also inflicts a +2 CMB Trip, for %{levels.Druid} min per day"',
  'Totemic Summons':
    'Section=magic ' +
    'Note="Can cast <i>Summon Nature\'s Ally</i> to summon %V with %{levels.Druid} temporary hit points; summoning a young creature lowers the spell level by 1, summoning an advanced or giant creature raises it by 1, and summoning an advanced giant creature raises it by 2"',
  'Wolf Totem':
    'Section=feature,magic,skill ' +
    'Note=' +
      '"Must choose a wolf Animal Companion or one of the Animal, Community, Liberation, or Travel Domains for Nature Bond",' +
      '"+4 Wild Shape level when taking a canine form",' +
      '"+4 full-round Wild Empathy with canines"',

  // Fighter
  // Archer
  'Archer':'Section=combat Note="Must choose a bow for Weapon Mastery"',
  'Evasive Archer':
    'Section=combat ' +
    'Note="+%{levels.Fighter>=17?4:2} Armor Class vs. ranged attacks"',
  'Expert Archer':'Section=combat Note="+%V attack and damage with bows"',
  'Hawkeye':
    'Section=combat,skill ' +
    'Note=' +
      '"+%V\' bow range",' +
      '"+%V Perception"',
  'Ranged Defense':
    'Section=combat Note="Has DR 5/- vs. ranged/Can catch and re-fire arrows"',
  'Safe Shot':
    'Section=combat ' +
    'Note="%{$\'fighterFeatures.Crossbowman\'?\'Crossbow\':\'Bow\'} attacks do not provoke AOO"',
  'Trick Shot (Archer)':
    'Section=combat ' +
    'Note="R30\' Can use a bow shot to perform %{(levels.Fighter+1)//4} choice%{levels.Fighter>6?\'s\':\'\'} of Disarm, Feint, %{levels.Fighter>=11?\'Sunder, Bull Rush, Grapple, and Trip\':\'and Sunder\'} with a -4 CMB"',
  'Volley':
    'Section=combat ' +
    'Note="Can use a full-round action to make bow attacks against each creature in a 15\' radius"',
  // Crossbowman
  'Crossbow Expert':
    'Section=combat Note="+%V attack and damage with crossbows"',
  'Crossbowman':
    'Section=combat Note="Must choose a crossbow for Weapon Mastery"',
  'Deadshot':
    'Section=combat ' +
    'Note="Inflicts +%{dexterityModifier//(combatNotes.greaterDeadshot?1:2)>?1} HP with readied crossbow shots"',
  'Greater Deadshot':'Section=combat Note="Has increased Deadshot effects"',
  'Improved Deadshot':
    'Section=combat ' +
    'Note="Crossbow readied attacks negate the target\'s Dexterity bonus to Armor Class"',
  'Meteor Shot':
    'Section=combat ' +
    'Note="Can suffer -4 on a crossbow attack to have a hit also inflict Bull Rush or Trip"',
  'Penetrating Shot':
    'Section=combat ' +
    'Note="Critical hits with a crossbow allow attacks with a -4 penalty on creatures in line behind the target"',
  'Pinpoint Targeting':Pathfinder.FEATURES['Pinpoint Targeting'],
  'Quick Sniper':
    'Section=combat,skill ' +
    'Note=' +
      '"Can return fire immediately with a loaded crossbow when hit by a ranged attack",' +
      '"+%{levels.Fighter//2} Stealth when sniping"',
  // Safe Shot as above
  // Free Hand Fighter
  'Deceptive Strike':
    'Section=combat,skill ' +
    'Note=' +
     '"+%{(levels.Fighter+2)//4} CMB and CMD on Disarm",' +
     '"+%{(levels.Fighter+2)//4} Bluff to feint or to create a distraction to hide"',
  'Elusive':
    'Section=combat Note="+%V dodge bonus to Armor Class in light or no armor"',
  'Interference':
    'Section=combat ' +
    'Note="Can use Disarm or Trip as a move action to make a foe flat-footed until it takes damage or the start of the next turn"',
  'Reversal':
    'Section=combat ' +
    'Note="Can use Disarm as an immediate action to redirect a melee attack from self to the Disarm target"',
  'Singleton':
    'Section=combat ' +
    'Note="+%{(levels.Fighter+1)//6} attacks and damage with a one-handed weapon when the other hand is free"',
  'Timely Tip':
    'Section=combat ' +
    'Note="Can use Disarm as a move action to negate a foe\'s shield bonus vs. next self attack"',
  // Mobile Fighter
  'Agility':
    'Section=save ' +
    'Note="+%{(levels.Fighter+2)//4} vs. paralyzed, slowed, and entangled"',
  'Fleet Footed':
    'Section=ability,skill ' +
    'Note=' +
      '"+10 Speed",' +
      '"Can take 10 on Acrobatics when distracted or threatened and take 20 %{levels.Fighter>9?levels.Fighter//5+\' times\':\'once\'} per day"',
  'Leaping Attack':
    'Section=combat ' +
    'Note="+%{(levels.Fighter-1)//4} attack and damage after moving at least 5\'"',
  'Rapid Attack':
    'Section=combat ' +
    'Note="Can combine a move with a full-attack action by forgoing the highest bonus attack"',
  'Whirlwind Blitz':
    'Section=combat ' +
    'Note="Can take a full-attack action or use Whirlwind Attack as a standard action"',
  // Phalanx Soldier
  'Deft Shield':
    'Section=combat,skill ' +
    'Note=' +
      '"Reduces the tower shield attack penalty by %V",' +
      '"Reduces the tower shield skill check penalty by %V"',
  'Irresistible Advance':
    'Section=combat ' +
    'Note="+%{shield==\'None\'?0:shield==\'Buckler\'?1:shield==\'Tower\'?4:shield=~\'Light\'?2:3} CMB on Bull Rush and Overrun"',
  'Phalanx Fighting':
    'Section=combat ' +
    'Note="Can use a polearm or spear 1-handed when holding a shield"',
  'Ready Pike':
    'Section=combat ' +
    'Note="Can brace a weapon as an immediate action, giving +%{(levels.Fighter-1)//4} attack and damage, %{levels.Fighter>8?(levels.Fighter-1)//4+\' times\':\'once\'} per day"',
  'Shield Ally (Fighter)':
    'Section=combat ' +
    'Note="Can use a heavy or tower shield and a move action to give self and adjacent allies a +%{levels.Fighter>=17?4:2} cover bonus to Armor Class and +%{levels.Fighter>=17?2:1} Reflex%{levels.Fighter>=13?\', or to give 1 adjacent ally \'+(levels.Fighter>=17?\'Improved Evasion, +8 Armor Class, and +4 Reflex,\':\'Evasion, +4 Armor Class, and +2 Reflex,\'):\'\'} until the start of the next turn"',
  'Shielded Fortress':
    'Section=combat,save ' +
    'Note=' +
      '"Shield cannot be disarmed or sundered/Can use a move action to give Evasion effects to adjacent allies until the start of the next turn and an immediate action to give Improved Evasion effects to 1 adjacent ally against 1 attack",' +
      '"Has the Evasion feature when using a shield and Improved Evasion when using a tower shield"',
  'Stand Firm':
    'Section=combat ' +
    'Note="+%{(levels.Fighter+2)//4} CMD vs. Bull Rush, Drag, Overrun, and Trip and saves vs. Trample damage"',
  // Polearm Master
  'Flexible Flanker':'Section=combat Note="Can flank from an adjacent square"',
  'Pole Fighting':
    'Section=combat ' +
    'Note="Can use an immediate action to shorten the grip on a spear or polearm, allowing attacks%{levels.Fighter<18?\' with a \'+(levels.Fighter-18)//4+\' penalty\':\'\'} vs. adjacent foes; a subsequent immediate action restores the extended grip"',
  'Polearm Master':
    'Section=combat Note="Must choose a spear or polearm for Weapon Mastery"',
  'Polearm Parry':
    'Section=combat ' +
    'Note="Can give an ally attacked by a threatened foe a +2 shield bonus to Armor Class and DR 5/- vs. an attack; can be given to self if the foe is not adjacent"',
  'Polearm Training':
    'Section=combat Note="+%V attacks and damage with spears and polearms"',
  'Steadfast Pike':
    'Section=combat ' +
    'Note="+%{(levels.Fighter+1)//4} readied attacks and AOO with spears and polearms"',
  'Step Aside':
    'Section=combat ' +
    'Note="Can follow a foe\'s 5\' step, subtracting 5\' of movement in the next turn; gains a +2 bonus to Armor Class vs. that foe until the end of the next turn"',
  'Sweeping Fend':
    'Section=combat ' +
    'Note="Can use a spear or polearm to make a -4 CMB Bull Rush or Trip"',
  // Roughrider
  'Armored Charger':
    'Section=combat,skill ' +
    'Note=' +
      '"Mount can move at full Speed when carrying a medium load or wearing barding",' +
      '"Suffers no Ride armor penalty"',
  'Indomitable Steed':
    'Section=combat Note="Self and mount gain DR 5/- when mounted"',
  'Leap From The Saddle':
    'Section=combat ' +
    'Note="Successful DC 20 Ride check after a mount move allows a dismount followed by a full-attack action"',
  'Mounted Mettle':
    'Section=combat ' +
    'Note="Self and mount gain +%{(levels.Fighter-1)//4} attacks and damage when adjacent or mounted"',
  'Relentless Steed':
    'Section=combat,skill ' +
    'Note=' +
      '"Mount can move at full Speed when carrying a heavy load or wearing heavy barding",' +
      '"Can reroll a Ride check or mount save %{levels.Fighter>14?(levels.Fighter-7)//4+\' times\':\'once\'} per day"',
  'Ride Them Down':
    'Section=combat ' +
    'Note="Can take a full-attack action during a mount move%{features.Trample?\' and can substitute an Overrun for any of the attacks\':\'\'}"',
  'Steadfast Mount':
    'Section=combat ' +
    'Note="Mount gains a +%{(levels.Fighter+2)//4} dodge bonus to Armor Class and an equal morale bonus to saves when adjacent or mounted after 1 hr practice"',
  'Unavoidable Onslaught':
    'Section=combat ' +
    'Note="Can make a mounted charge through allies\' squares and over difficult terrain"',
  // Savage Warrior
  'Careful Claw':
    'Section=combat ' +
    'Note="Reduces the contact damage from making a natural attack by %{levels.Fighter//2} HP"',
  'Greater Savage Charge':
    'Section=combat,combat ' +
    'Note=' +
      '"Has increased Savage Charge effects",' +
      '"Can charge through allies\' squares and over difficult terrain"',
  'Natural Savagery':
    'Section=combat ' +
    'Note="+%{(levels.Fighter-1)//4} attacks and damage with natural weapons and on grapple CMB and CMD"',
  'Natural Weapon Mastery':
    'Section=combat ' +
    'Note="Critical threats with a chosen natural weapon are automatically confirmed and gain +1 damage multiplier"',
  'Savage Charge':
    'Section=combat ' +
    'Note="Can suffer -%{levels.Fighter//(combatNotes.greaterSavageCharge?4:2)} Armor Class when charging to gain +%{levels.Fighter//2} on Bull Rush and Overrun attempts and to make a +%{levels.Fighter//2} attack with a natural weapon at the end of the charge"',
  'Spark Of Life':
    'Section=save ' +
    'Note="+%{(levels.Fighter+2)//4} vs. energy drain and death effects"',
  // Shielded Fighter
  'Active Defense':
    'Section=combat ' +
    'Note="Gains a +%{(levels.Fighter+1)//4} dodge bonus to Armor Class when using a shield and fighting defensively, using Combat Expertise, or using total defense; can use a swift action to share this bonus with 1 adjacent ally or half the bonus with all adjacent allies"',
  'Shield Buffet':
    'Section=combat ' +
    'Note="Can use a %{levels.Fighter>=13?\'swift\':\'move\'} action for a combat maneuver that inflicts -2 attacks and -2 Armor Class vs. self on an adjacent foe until the beginning of the next turn"',
  'Shield Fighter':
    'Section=combat ' +
    'Note="+%{(levels.Fighter-1)//4} shield bash attacks and damage, and can alternate between shield bash and weapon attacks when making a full-attack action"',
  'Shield Guard':
    'Section=combat ' +
    'Note="Can use a swift action to prevent foes in %{shield==\'Tower\'?\'3 chosen contiguous adjacent squares\':shield=~\'Heavy\'?\'2 chosen contiguous adjacent squares\':\'a chosen adjacent square\'} from flanking self"',
  'Shield Mastery':'Section=combat Note="Has DR 5/- when using a shield"',
  'Shield Ward':
    'Section=combat,combat,save ' +
    'Note=' +
      '"+%V touch Armor Class",' +
      '"Shield cannot be Disarmed or Sundered",' +
      '"+%V Reflex/Has the Evasion feature when using a shield"',
  // Two-Handed Fighter
  'Backswing':
    'Section=combat ' +
    'Note="+%{strengthModifier*2-strengthModifier*1.5//1} damage on the second and following attacks during a full-attack action with a two-handed weapon"',
  'Devastating Blow':
    'Section=combat ' +
    'Note="Can use a standard action for a two-handed weapon single attack at a -5 penalty that makes a crit threat on any hit"',
  'Greater Power Attack':
    'Section=combat ' +
    'Note="Using Power Attack with a two-handed weapon increases the damage bonus to +%V"',
  'Overhand Chop':
    'Section=combat ' +
    'Note="+%{strengthModifier*2-strengthModifier*1.5//1} damage on single attacks with a two-handed weapon"',
  'Piledriver':
    'Section=combat ' +
    'Note="Can use a standard action to make a single attack with a two-handed weapon; a hit can be followed by a Bull Rush or Trip that provokes no AOO"',
  'Shattering Strike':
    'Section=combat ' +
    'Note="+%{(levels.Fighter+2)//4} CMB and CMD on Sunder and inflicts +%{(levels.Fighter+2)//4} HP vs. objects"',
  'Two-Handed Fighter':
    'Section=combat ' +
    'Note="Weapon Training bonuses apply only to two-handed melee weapons"',
  // Two-Weapon Warrior
  'Deadly Defense':
    'Section=combat ' +
    'Note="After a taking a full-attack action with two weapons, can make an AOO on every attacking foe until the start of the next turn"',
  'Defensive Flurry':
    'Section=combat ' +
    'Note="Taking a full-attack action with two weapons gives a +%{(levels.Fighter+1)//4} dodge bonus to Armor Class until the start of the next turn"',
  'Deft Doublestrike':
    'Section=combat ' +
    'Note="Can make a Disarm, Sunder, or Trip attempt as an immediate action without provoking AOO after hitting a foe with two weapons"',
  'Doublestrike':
    'Section=combat ' +
    'Note="Can use a standard action to attack with two weapons"',
  'Equal Opportunity':'Section=combat Note="Can make an AOO with two weapons"',
  'Improved Balance':
    'Section=combat ' +
    'Note="Reduces the two-weapon fighting penalties by %{combatNotes.perfectBalance?2:1} or treats a one-handed weapon in the off hand as a light weapon"',
  'Perfect Balance':
    'Section=combat Note="Has increased Improved Balance effects"',
  'Twin Blades':
    'Section=combat ' +
    'Note="+%{(levels.Fighter-1)//4} attacks and damage when taking a full-attack action with two weapons or a double weapon"',
  // Weapon Master
  'Critical Specialist':
    'Section=combat ' +
    'Note="Critical hits with a favored weapon inflict a +4 save DC vs. their effects"',
  'Deadly Critical':
    'Section=combat ' +
    'Note="Can add 1 to the critical hit multiplier of a favored weapon %{levels.Fighter>15?(levels.Fighter-10)//3+\' times\':\'once\'} per day"',
  'Mirror Move':
    'Section=combat ' +
    'Note="Gains a +%{(levels.Fighter+1)//4} insight bonus to Armor Class when attacked with a favored weapon"',
  'Reliable Strike':
    'Section=combat ' +
    'Note="Can reroll an attack, critical hit confirmation, miss chance, or damage with a favored weapon %{levels.Fighter>9?levels.Fighter//5+\' times\':\'once\'} per day"',
  'Unstoppable Strike':
    'Section=combat ' +
    'Note="Can use a standard action to make a touch attack with a favored weapon that ignores DR or hardness"',
  'Weapon Guard':
    'Section=combat ' +
    'Note="+%{(levels.Fighter+2)//4} CMD vs. Disarm and Sunder when wielding a favored weapon and on saves vs. effects that target it"',
  'Weapon Training (Weapon Master)':
     'Section=combat ' +
     'Note="+%{(levels.Fighter+1)//4} attacks and damage with a favored weapon"',

  // Monk
  // Drunken Master
  'Drunken Courage':
    'Section=save ' +
    'Note="Having at least 1 drunken Ki Point available gives immunity to fear"',
  'Drunken Ki':
    'Section=combat,feature ' +
    'Note=' +
      '"Having at least 1 drunken Ki Point available allows spending 1 Ki Point to move 5\' as a swift action without provoking AOO",' +
      '"Can use a %{featureNotes.fastDrinker?\'swift\':\'standard\'} action to gain %{featureNotes.deepDrinker?\'2 drunken Ki Points\':\'1 drunken Ki Point\'} (maximum %{(levels.Monk-1)//2}) for 1 hr from an alcoholic drink"',
  'Drunken Resilience':
    'Section=combat ' +
    'Note="Having at least 1 drunken Ki Point available gives DR %{(levels.Monk-10)//3}/-"',
  'Drunken Strength':
    'Section=combat ' +
    'Note="Having at least 1 drunken Ki Point available allows spending 1 Ki Point to inflict +1d6 HP melee damage%{levels.Monk>9?\' or spending 2\'+(levels.Monk>14?\' to \'+levels.Monk//5:\'\')+\' drunken Ki Points to inflict +2d6 HP\'+(levels.Monk>14?\' to +\'+levels.Monk//5+\'d6 HP\':\'\'):\'\'}"',
  'Firewater Breath':
    'Section=combat ' +
    'Note="Having at least 1 drunken Ki Point available allows using a standard action and spending 4 Ki Points to take a drink of alcohol and breathe a 30\' cone that inflicts 20d6 HP fire (save Reflex DC %{10+levels.Monk//2+wisdomModifier} half)"',
  // Hungry Ghost Monk
  'Life From A Stone':
    'Section=combat Note="Has increased Life Funnel and Steal Ki effects"',
  'Life Funnel':
    'Section=combat ' +
    'Note="Having at least 1 Ki Point available when scoring a critical hit or reducing a%{combatNotes.lifeFromAStone?\'\':\' living\'} foe to 0 hit points restores %{levels.Monk} hit points"',
  'Punishing Kick':
    'Section=combat ' +
    'Note="Successful kick attack inflicts a choice of a %{5+($\'features.Hungry Ghost Monk\'?(levels.Monk-5)//5*5:0)}\' Push or %{$\'features.Hungry Ghost Monk\'&&levels.Monk>14?\\"a 5\' push and \\":\'\'}knocked prone (save Fortitude DC %{10+level//2+wisdomModifier} inflicts push only) %{(levels.Monk||0)+(level-(levels.Monk||0))>1?(levels.Monk||0)+(level-(levels.Monk||0))//4+\' times\':\'once\'} per day"',
  'Sipping Demon':
    'Section=combat ' +
    'Note="Having at least 1 Ki Point available gives 1 temporary hit point from a successful attack, or %{wisdomModifier} temporary hit point%{wisdomModifier==1?\'\':\'s\'} from a critical hit, to a maximum of %{levels.Monk}, for 1 hr"',
  'Steal Ki':
    'Section=combat ' +
    'Note="Having at least 1 Ki Point available when scoring a critical hit or reducing a%{combatNotes.lifeFromAStone?\'\':\' living\'} foe to 0 hit points restores 1 Ki Point%{levels.Monk>10?\' and gives an immediate +\'+wisdomModifier+\' save vs. an existing disease\':\'\'}"',
  // Ki Mystic
  'Ki Mystic':
    'Section=ability,combat,skill ' +
    'Note=' +
      '"Can use a swift action and spend 1 Ki Point for +4 on any ability check",' +
      '"Has %{wisdomModifier} Ki Point%{wisdomModifier==1?\'\':\'s\'} available at level 3",' +
      '"+2 all Knowledge when Ki Pool is not empty/Can use a swift action and spend 1 Ki Point for +4 on any skill check"',
  'Mystic Insight':
    'Section=combat ' +
    'Note="R30\' Can use an immediate action and spend 2 Ki Points to give an ally a reroll on an attack or save"',
  'Mystic Persistence':
    'Section=combat ' +
    'Note="Can use a swift action and spend 2 Ki Points to create a 20\' aura that gives self and allies the better of two attack and save rolls for 1 rd; can increase the number of Ki Points spent to lengthen the duration by 1 rd per 2 Ki Points"',
  'Mystic Prescience':'Section=combat Note="+%V Armor Class/+%V CMD"',
  'Mystic Visions':
    'Section=magic ' +
    'Note="Can spend 2 Ki Points while resting to use <i>Divination</i> effects" ' +
    'Spells="Divination" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Monk',
  // Monk Of The Empty Hand
  'Ki Pool (Monk Of The Empty Hand)':
    'Section=combat ' +
    'Note="Can spend 1 Ki Point to increase the range of an improvised thrown weapon or shuriken by 20\' for 1 rd"',
  'Ki Weapons':
    'Section=combat ' +
    'Note="Can spend 1 Ki Point to inflict %{combatNotes.unarmedStrike} with an improvised weapon for 1 rd%{levels.Monk>=11?\'/Can spend up to \'+(levels.Monk>14?5:3)+\' Ki Points to give an improvised weapon an enhancement bonus or special ability for 1 rd\':\'\'}"',
  'Monk Of The Empty Hand':
    'Section=combat,combat ' +
    'Note=' +
      '"Weapon Proficiency is limited to shuriken",' +
      '"Can make Flurry Of Blows attacks only with Unarmed Strikes and improvised weapons"',
  'Versatile Improvisation':
    'Section=combat Note="Can change the damage type of an improvised weapon"',
  // Monk Of The Four Winds
  'Aspect Master':'Section=feature Note="1 selection"',
  'Aspect Of The Carp':
    'Section=ability,feature ' +
    'Note=' +
      '"Has a %{speed}\' swim Speed",' +
      '"Can breathe water"',
  'Aspect Of The Ki-Rin':
    'Section=ability Note="Can fly %{speed}\' each rd between landings"',
  'Aspect Of The Monkey':
    'Section=ability,feature ' +
    'Note=' +
      '"Has a %{speed}\' climb Speed",' +
      '"Can use tail to pick up objects and make unarmed attacks"',
  'Aspect Of The Oni':
    'Section=magic ' +
    'Note="Can use <i>Gaseous Form</i> effects for %{levels.Monk} min per day" ' +
    'Spells="Gaseous Form" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Monk',
  'Aspect Of The Owl':'Section=ability Note="Has a 30\' fly Speed"',
  'Aspect Of The Tiger':
    'Section=combat Note="Can charge %{speed*10}\' and pounce once per hr"',
  'Elemental Fist':
    'Section=combat ' +
    'Note="Can have an Unarmed Strike inflict +%{1+(($\'features.Monk Of The Four Winds\'?levels.Monk:0)//5)}d6 HP of a choice of acid, cold, electricity, or fire once per rd %{(levels.Monk||0)+(level-(levels.Monk||0))//4)>1?(levels.Monk||0)+(level-(levels.Monk||0))//4+\' times\':\'once\'} per day"',
  'Immortality':
    'Section=feature ' +
    'Note="Does not age and spontaneously reincarnates after 1 day if killed"',
  'Slow Time':
    'Section=combat ' +
    'Note="Can spend 6 Ki Points to use 3 standard actions in a rd to attack, use a skill, use an extraordinary ability, or move; movement during the rd provokes no AOO"',
  // Monk Of The Healing Hand
  'Ancient Healing Hand':
    'Section=combat ' +
    'Note="Can use a full-rd action and spend 2 Ki Points to restore %{levels.Monk} hit points to another"',
  'Ki Sacrifice':
    'Section=magic ' +
    'Note="Can spend entire Ki Pool in a 1 hr ritual for <i>Raise Dead</i> (minimum 6 Ki Points)%{levels.Monk>14?\' or <i>Resurrection</i> (minimum 8 Ki Points) effects\':\'\'}; the Ki Pool does not replenish for 24 hr" ' +
    'Spells="Raise Dead","15:Resurrection" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Monk',
  'True Sacrifice':
    'Section=magic ' +
    'Note="Can permanently destroy self to use R50\' <i>True Resurrection</i> effects on allies\' corpses" ' +
    'Spells="True Resurrection" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Monk',
  // Monk Of The Lotus
  'Learned Master':
    'Section=skill ' +
    'Note="Knowledge and Linguistics are class skills/+%1 all Knowledge/+%1 Linguistics"',
  'Touch Of Peace':
    'Section=magic ' +
    'Note="Can spend 6 Ki Points to have an attack instead inflict <i>Charm Monster</i> effects with no save for %{levels.Monk} days once per day; attacking the target or directing it to attack others ends the effect" ' +
    'Spells="Charm Monster" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Monk',
  'Touch Of Serenity':
    'Section=combat ' +
    'Note="Can forgo attack damage to prevent a foe from attacking or spellcasting for %{1+($\'features.Monk Of The Lotus\'?levels.Monk//6:0)} rd (save Will DC %{10+level//2+wisdomModifier} negates) %{(levels.Monk||0)+(level-(levels.Monk||0))//4>1?(levels.Monk||0)+(level-(levels.Monk||0))//4+\' times\':\'once\'} per day"',
  'Touch Of Surrender':
    'Section=magic ' +
    'Note="When a self melee attack reduces the target to 0 or negative hit points, can spend 6 Ki Points to instead inflict reduction to 0 hit points, disabled, and <i>Charm Monster</i> effects with no save that last for %{levels.Monk} days; can have only 1 Touch Of Surrender active at a time" ' +
    'Spells="Charm Monster" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Monk',
  // Monk Of The Sacred Mountain
  'Adamantine Monk':
    'Section=combat,combat ' +
    'Note=' +
      '"Has DR %V/-",' +
      '"Can spend 1 Ki Point to gain DR %{combatNotes.adamantineMonk*2}/- until the start of the next turn"',
  'Bastion Stance':
    'Section=combat ' +
    'Note="%{levels.Monk>15?\'Immune to forced movement\':\'Ending a turn in the same space that it started gives immunity to knocked prone and forced movement until the start of the next turn\'}"',
  'Iron Limb Defense':
    'Section=combat ' +
    'Note="Ending a turn in the same space that it started gives a +2 shield bonus Armor Class and CMD until the start of the next turn; can spend 1 Ki Point to increase this to +4"',
  'Iron Monk':
    'Section=combat ' +
    'Note="+1 natural armor bonus to Armor Class/Has the Toughness feature"',
  'Vow Of Silence':
    'Section=combat,feature,skill ' +
    'Note=' +
      '"+2 insight bonus to Armor Class/+2 CMD",' +
      '"Speaking negates Vow Of Silence bonuses for 24 hr",' +
      '"+4 Perception/+4 Sense Motive/+4 Stealth"',
  // Weapon Adept
  // Evasion as above
  'Perfect Strike':
    'Section=combat ' +
    'Note="Can use the best of %{$\'features.Weapon Adept\'&&levels.Monk>9?3:2} rolls, using the other as needed for a critical hit confirmation roll, when attacking with a %{$\'features.Zen Archer\'?\'bow\':\'kama, nunchaku, quarterstaff, sai, or siangham\'} %{(levels.Monk||0)+(level-(levels.Monk||0))//4>1?(levels.Monk||0)+(level-(levels.Monk||0))//4+\' times\':\'once\'} per day"',
  'Pure Power':'Section=ability Note="+2 Strength/+2 Dexterity/+2 Wisdom"',
  'Uncanny Initiative':
    'Section=combat Note="Can choose Initiative value instead of rolling"',
  'Way Of The Weapon Master':
     'Section=feature Note="+1 General Feat (Weapon Focus (choice of monk weapon))%1"',
  // Zen Archer
  'Ki Arrows':
    'Section=combat ' +
    'Note="Can spend 1 Ki Point to inflict %{combatNotes.unarmedStrike} HP with arrows until the start of the next turn"',
  'Ki Focus Bow':
    'Section=combat ' +
    'Note="Having at least 1 Ki Point available allows using arrows for Ki attacks"',
  'Ki Pool (Zen Archer)':
    'Section=combat ' +
    'Note="Can spend 1 Ki Point to increase the range of a bow by 50\' for 1 rd"',
  // Perfect Strike as above
  'Point-Blank Master':
    'Section=combat ' +
    'Note="Using a chosen ranged weapon while threatened provokes no AOO"',
  'Reflexive Shot':'Section=combat Note="Can make AOO with a bow"',
  'Way Of The Bow':
    'Section=feature Note="+1 General Feat (Weapon Focus (choice of bow))%1"',
  'Trick Shot (Zen Archer)':
    'Section=combat ' +
    'Note="Can spend 1 Ki Point to ignore concealment with a bow attacks, 2 to ignore total concealment or cover, or 3 to ignore total cover, for 1 rd"',
  'Zen Archer':
    'Section=combat,combat ' +
    'Note=' +
      '"Weapon Proficiency (Composite Longbow/Composite Shortbow/Longbow/Shortbow)",' +
      '"Can make Flurry Of Blows attacks only with a bow"',
  'Zen Archery':'Section=combat Note="+%V bow attacks"',

  // Paladin
  // Divine Defender
  'Divine Armor':
    'Section=combat ' +
    'Note="Can bind a celestial spirit to armor for %{levels.Paladin} min %{levels.Paladin>8?(levels.Paladin-1)//4+\' times\':\'once\'} per day; while bound, the armor emits light as a torch and gives %{(levels.Paladin-2)//3} benefits chosen from a sacred bonus to Armor Class of up to +%{(levels.Paladin-2)//3<?3} and the <i>champion</i>, <i>ghost touch</i>, <i>heavy fortification</i>, <i>invulnerability</i>, <i>light fortification</i>, <i>moderate fortification</i>, <i>spell resistance</i>, <i>energy resistance</i>, <i>improved energy resistance</i>, and <i>righteous</i> properties; destruction of bound armor prevents a new binding and inflicts -1 attacks and weapon damage for 30 days or until a Paladin level is gained"',
  'Shared Defense':
    'Section=combat ' +
    'Note="Can use a standard action and expend 1 Lay On Hands use to give a +%{levels.Paladin>=15?3:levels.Paladin>=9?2:1} sacred bonus to Armor Class and CMD%{levels.Paladin>=18?\', plus automatic stabilization, immunity to bleed damage, and 25% chance to negate sneak attacks and critical hits,\':levels.Paladin>=12?\', plus automatic stabilization and immunity to bleed damage,\':levels.Paladin>=6?\', plus automatic stabilization,\':\'\'} to allies within %{5+levels.Paladin//6*5}\' for %{charismaModifier} rd"',
  // Hospitaler
  'Aura Of Healing':
    'Section=combat ' +
    'Note="Can expend 1 Channel Energy use to create a 30\' emanation that stabilizes allies, restores hit points equal to their HD once per use, gives them immunity to bleed damage, and allows an additional save vs. an existing condition once per day, for %{levels.Paladin} rd"',
  'Channel Positive Energy (Hospitaler)':
    'Section=combat Note="Has the Channel Energy feature"',
  // Sacred Servant
  'Call Celestial Ally':
    'Section=magic ' +
    'Note=' +
      '"Can cast <i>%{levels.Paladin<12?\'Lesser \':levels.Paladin>=16?\'Greater \':\'\'}Planar Ally</i> once per week" ' +
    'Spells="Lesser Planar Ally","12:Planar Ally","16:Greater Planar Ally" ' +
    'SpellAbility=Wisdom ' +
    'SpellLevel=levels.Paladin',
  'Divine Holy Symbol':
    'Section=magic ' +
    'Note="Can bind a celestial spirit to a holy symbol for %{levels.Paladin} min %{levels.Paladin>8?(levels.Paladin-1)//4+\' times\':\'once\'} per day; while bound, the holy symbol emits light as a torch and gives %{(levels.Paladin-2)//3} benefits chosen from a +1 caster level to paladin spells, +1 DC to Channel Energy used to harm undead, +1d6 to Channel Energy effects, or +1 use per day of Lay On Hands; destruction of a bound holy symbol prevents binding another and inflicts -1 attacks and weapon damage for 30 days or until a Paladin level is gained"',
  'Domain (Paladin)':'Section=feature Note="1 selection"',
  // Shining Knight
  "Knight's Charge":
    'Section=combat ' +
    'Note="Mounted charge provokes no AOO, and Smite Evil at the end of a mounted charge inflicts panicked for %{levels.Paladin//2} rd (save Will DC %{10+levels.Paladin//2+charismaModifier} negates)"',
  'Shining Knight':'Section=companion Note="Must form Divine Bond with mount"',
  'Skilled Rider':
    'Section=companion,skill ' +
    'Note=' +
      '"+%V saves",' +
      '"Suffers no Ride armor penalty"',
  // Undead Scourge
  'Aura Of Life':
    'Section=combat ' +
    'Note="Undead within 10\' suffer -4 Will vs. positive energy and no recovery of hit points from channeled negative energy"',
  'Undead Annihilation':
    'Section=combat ' +
    'Note="Smite Evil destroys undead targets with up to %{levels.Paladin*2-1} HD (save Will DC %{10+levels.Paladin//2+charismaModifier} negates)"',
  // Warrior Of The Holy Light
  'Power Of Faith':
   'Section=combat,magic ' +
   'Note=' +
     '"Can expend a use of Lay On Hands to create a %{levels.Paladin>=20?60:30}\' emanation that %{levels.Paladin>=12?\'acts a as <i>Daylight</i> spell and \':\'\'}gives allies a +%{levels.Paladin>=20?2:1} morale bonus to Armor Class, attacks, damage, and saves vs. fear%{levels.Paladin>=12?\', resistance \'+(levels.Paladin>=20?20:10)+\' to a chosen energy type,\':\'\'}%{levels.Paladin>=16?\' a \'+(levels.Paladin>=20?50:25)+\'% chance of negating critical hits,\':\'\'}%{levels.Paladin>=8?\' and restoration of \'+(levels.Paladin>=20?2:1)+\'d4 ability damage once per day\':\'\'}, for 1 min",' +
     '"Can use Lay On Hands an additional %{levels.Paladin//4} times per day" ' +
    'Spells="12:Daylight" ' +
    'SpellAbility=Wisdom ' +
    'SpellLevel=levels.Paladin',
  'Shining Light':
    'Section=combat ' +
    'Note="30\' emanation inflicts %{levels.Paladin//2}d6 HP and blindness for 1 rd on evil creatures, or blindness for 1d4 rd on evil outsiders, dragons, and undead (save Reflex DC %{10+levels.Paladin//2+charismaModifier} half HP only), and good creatures regain %{levels.Paladin//2}d6 hit points and gain +2 ability checks, attack, saves, and skill checks for 1 rd, %{levels.Paladin>16?(levels.Paladin-11)//3+\' times\':\'once\'} per day"',

  // Antipaladin
  'Aura Of Cowardice':
    'Section=combat ' +
    'Note="Foes within 10\' suffer -4 saves vs. fear and lose immunity to fear"',
  'Aura Of Despair (Antipaladin)':
    'Section=combat Note="Foes within 10\' suffer -2 on all saves"',
  'Aura Of Evil':'Section=feature Note="Visible to <i>Detect Evil</i>"',
  'Aura Of Sin':
    'Section=combat ' +
    'Note="Self weapons and ally attacks vs. foes within 10\' count as evil-aligned for overcoming DR"',
  'Aura Of Depravity':
    'Section=combat,combat ' +
    'Note=' +
      '"Has DR 5/good",' +
      '"Foes within 10\' suffer -4 saves vs. compulsion"',
  'Aura Of Vengeance':
    'Section=combat ' +
    'Note="Can expend 2 Smite Good uses to allow allies within 10\' to Smite Good; must be used before the start of the next turn, and the bonuses last for 1 min"',
  'Channel Negative Energy':
    'Section=combat ' +
    'Note="Can expend 2 Touch Of Corruption uses to use Channel Energy effects"',
  'Cruelty':
    'Section=feature,magic ' +
    'Note=' +
      '"%V selections",' +
      '"Touch Of Corruption also inflicts a choice of %V (save Fortitude DC %{10+levels.Antipaladin//2+charismaModifier} negates)" ' +
    'Spells="9:Bestow Curse","9:Contagion","9:Poison" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Antipaladin',
  'Detect Good':
    'Section=magic ' +
    'Note="Can use <i>Detect Good</i> effects at will" ' +
    'Spells="Detect Good" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Antipaladin',
  'Fiendish Boon':'Section=feature Note="1 selection"',
  'Fiendish Servant':
    'Section=magic ' +
    'Note="Can permanently select a level %{(levels.Antipaladin+1)//2} chaotic evil creature or fiendish animal%{levels.Antipaladin>10?\' with the advanced template\'+(levels.Antipaladin>14?\' and SR \'+(levels.Antipaladin+11):\'\'):\'\'} that can be summoned %{levels.Antipaladin>8?(levels.Antipaladin-1)//4+\' times\':\'once\'} per day; death or banishment of the servant prevents summoning another and inflicts -1 attacks and damage for 30 days or until a Antipaladin level is gained"',
  'Fiendish Weapon':
    'Section=combat ' +
    'Note="Can bind a fiendish spirit to a weapon for %{levels.Antipaladin} min %{levels.Antipaladin>8?(levels.Antipaladin-1)//4+\' times\':\'once\'} per day; while bound, the weapon gains %{(levels.Antipaladin-2)//3} benefits chosen from a +1 enhancement to attacks and damage (this stacks with an existing enhancement to a maximum of +5) or choices of <i>anarchic</i>, <i>flaming</i>, <i>flaming burst</i>, <i>keen</i>, <i>speed</i>, <i>unholy</i>, <i>vicious</i>, <i>vorpal</i>, or <i>wounding</i>; destruction a bound weapon prevents binding another and inflicts -1 attacks and damage for 30 days or until an Antialadin level is gained"',
  'Plague Bringer':
    'Section=save ' +
    'Note="Immune to the effects of disease, but can be a carrier"',
  'Smite Good':
    'Section=combat ' +
    'Note="Can gain +%{charismaModifier>?0} attacks, inflict +%{levels.Antipaladin} HP, bypass DR, and gain a +%{charismaModifier>?0} deflection bonus to Armor Class vs. a chosen good foe %{levels.Antipaladin>3?(levels.Antipaladin+2)//3+\' times\':\'once\'} per day; inflicts an additional +%{levels.Antipaladin} HP on the first hit if the target is an outsider, dragon, cleric, or paladin"',
  'Touch Of Corruption':
    'Section=magic ' +
    'Note="Touch inflicts %Vd6 HP without provoking AOO %{%1>1?%1+\' times\':\'once\'} per day; use on undead instead restores hit points"',
  'Unholy Champion':
    'Section=combat,combat ' +
    'Note=' +
      '"Has DR 10/good",' +
      '"Channel Negative Energy and Touch Of Corruption heal or inflict the maximum possible hit points/Using Smite Good vs. an outsider immediately ends the use and inflicts <i>Banishment</i> effects" ' +
    'Spells="Banishment" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Antipaladin',
  'Unholy Resilience':'Section=save Note="+%V Fortitude/+%V Reflex/+%V Will"',

  // Ranger
  // Beast Master
  'Beast Master':
    'Section=skill Note="+2 Handle Animal and Wild Empathy with companion"',
  'Improved Empathic Link':
    'Section=companion ' +
    'Note="Can communicate emotions with an animal companion and use a swift action to see through its eyes when within 1 mile"',
  'Strong Bond':
    'Section=companion ' +
    'Note="Has a bonding level of %{levels.Ranger} with animal companions"',
  // Guide
  'Improved Ranger\'s Luck':
    'Section=combat Note="Has increased Ranger\'s Luck effects"',
  'Inspired Moment':
    'Section=combat ' +
    'Note="Can use a free action to gain +10 Speed, an extra move or swift action, +4 Armor Class and attacks, +4 ability and skill checks, and automatic critical hit confirmation until the end of the next turn %{levels.Ranger>18?\'2 times\':\'once\'} per day"',
  "Ranger's Focus":
    'Section=combat ' +
    'Note="Can gain +%{2+levels.Ranger//5*2} attacks and damage vs. a chosen target until it surrenders or is reduced to 0 or negative hit points %{levels.Ranger>3?(levels.Ranger+2)//3+\' times\':\'once\'} per day"',
  "Ranger's Luck":
    'Section=combat ' +
    'Note="Can reroll an attack%{$\\"combatNotes.improvedRanger\'sLuck\\"?\' with a +4 bonus\':\'\'} or force an attacker to reroll%{$\\"combatNotes.improvedRanger\'sLuck\\"?\' with a -4 penalty\':\'\'} %{levels.Ranger>13?(levels.Ranger-4)//5+\' times\':\'once\'} per day"',
  'Terrain Bond':
    'Section=combat,skill ' +
    'Note=' +
      '"Allies within sight and hearing gain +2 Initiative in a favored terrain",' +
      '"Allies within sight and hearing gain +2 Perception, Stealth, and Survival and leave no trail in a favored terrain"',
  // Horse Lord
  'Mounted Bond':
    'Section=companion,skill ' +
    'Note=' +
      '"Has the Animal Companion feature with mount",' +
      '"+2 Handle Animal and Wild Empathy with companion"',
  'Spiritual Bond':
    'Section=companion ' +
    'Note="Can give mount %{levels.Ranger} temporary hit points once per day and, while they last, can decide each time it takes damage and is within 30\' to transfer half the damage to self"',
  // Strong Bond as above
  // Infiltrator
  'Adaptation':
    'Section=feature ' +
    'Note="Can use an adaptation associated with %{levels.Ranger>7?(levels.Ranger+2)//5+\' favored enemies\':\'a favored enemy\'} for %{levels.Ranger*10} min per day in 10 min increments"',
  // Shapeshifter
  'Dual Form Shifter':
    'Section=feature Note="Can use 2 Shifter\'s Blessings forms simultaneously"',
  'Form Of The Bear':
    'Section=ability ' +
    'Note="+%{featureNotes.masterShifter?8:4} Strength%{featureNotes.masterShifter?\'\':\' and -10 Speed\'} in shifted form"',
  'Form Of The Cat':
    'Section=ability,skill ' +
    'Note=' +
      '"+%{featureNotes.masterShifter?20:10} Speed in shifted form",' +
      '"+%{featureNotes.masterShifter?10:4} Acrobatics and Climb in shifted form"',
  'Form Of The Dragon':
    'Section=ability,combat ' +
    'Note=' +
      '"Has a 30\' fly Speed with average maneuverability in shifted form",' +
      '"+%{featureNotes.masterShifter?4:2} natural armor bonus to Armor Class in shifted form"',
  'Form Of The Eagle':
    'Section=ability,skill ' +
    'Note=' +
      '"Has a 40\' fly Speed with good maneuverability in shifted form",' +
       '"+10 Perception in shifted form"',
  'Form Of The Jackal':
    'Section=combat ' +
    'Note="Can move %{featureNotes.masterShifter?\'full\':\'half\'} speed without provoking AOO in shifted form"',
  'Form Of The Otter':
    'Section=ability,skill ' +
    'Note=' +
      '"Has a %{featureNotes.masterShifter?60:30}\' swim Speed in shifted form",' +
      '"+%{featureNotes.masterShifter?5:8} Swim in shifted form"',
  'Master Shifter':
    'Section=feature,magic ' +
    'Note=' +
      '"Has increased Shifter\'s Blessing effects",' +
      '"Can use <i>Beast Shape IV</i> or <i>Form Of The Dragon I</i> effects instead of Shifter\'s Blessing forms" ' +
    'Spells="Beast Shape IV","Form Of The Dragon I" ' +
    'SpellAbility=Wisdom ' +
    'SpellLevel=levels.Ranger',
  "Shifter's Blessing":
    'Section=feature,feature ' +
    'Note=' +
      '"%V selection%{levels.Ranger>7?\'s\':\'\'}",' +
      '"Can shift form for %{levels.Ranger+wisdomModifier} rd %{levels.Ranger>7?(levels.Ranger+2)//5+\' times\':\'once\'} per day"',
  // Skirmisher
  'Aiding Attack':
    'Section=combat ' +
    'Note="Can use a Hunter\'s Trick as a free action after hitting a foe to give an ally +2 on its next attack on that foe before the start of the next turn"',
  'Bolster Companion':
    'Section=companion ' +
    'Note="Can use a Hunter\'s Trick as an immediate action to give an animal companion +4 Armor Class, +4 CMD, and half damage when a foe hits it"',
  'Catfall':
    'Section=save ' +
    'Note="Can use a Hunter\'s Trick as an immediate action to ignore 20\' of falling damage"',
  'Chameleon Step':
    'Section=combat ' +
    'Note="Can use a Hunter\'s Trick to move double speed without a Stealth penalty"',
  'Cunning Pantomime':
    'Section=skill ' +
    'Note="Can use a Hunter\'s Trick as a standard action to communicate with any speaking creature for 10 min; suffers a -4 penalty to Bluff and Diplomacy"',
  'Defensive Bow Stance':
    'Section=combat ' +
    'Note="Can use a Hunter\'s Trick as a swift action to make ranged attacks without provoking AOO until the start of the next turn"',
  'Deft Stand':
    'Section=combat ' +
    'Note="Can use a Hunter\'s Trick to stand without provoking AOO"',
  'Distracting Attack':
    'Section=combat ' +
    'Note="Can use a Hunter\'s Trick as a free action with an attack to also inflict -2 attacks for 1 rd"',
  'Hateful Attack':
    'Section=combat ' +
    'Note="Can use a Hunter\'s Trick as a free action with an attack on a favored enemy to double the weapon\'s threat range"',
  'Heel':
    'Section=companion ' +
    'Note="Can use a Hunter\'s Trick as an immediate action to allow an animal companion to move to a spot adjacent to self without provoking AOO in its starting square"',
  'Hobbling Attack':
    'Section=combat ' +
    'Note="Can use Hunter\'s Trick as a free action with a successful attack to also inflict half Speed on land for 1d4 rd"',
  "Hunter's Tricks":
    'Section=combat,feature ' +
    'Note=' +
      '"Can use a Hunter\'s Trick %{levels.Ranger//2+wisdomModifier} times per day",' +
      '"%V selection%{levels.Ranger>6?\'s\':\'\'}"',
  'Quick Climb':
    'Section=skill ' +
    'Note="Can use a Hunter\'s Trick to climb as a move action at full speed without penalty"',
  'Quick Healing':
    'Section=combat ' +
    'Note="Can use a Hunter\'s Trick as a swift action to use Heal on an adjacent dying creature or as a move action to give a potion to an adjacent unconscious creature"',
  'Quick Swim':
    'Section=skill ' +
    'Note="Can use a Hunter\'s Trick to swim as a move action at full speed without penalty"',
  "Ranger's Counsel":
    'Section=skill ' +
    'Note="Can use a Hunter\'s Trick as a swift action to give allies within sight and hearing +2 on a choice of a known skill for 1 rd"',
  'Rattling Strike':
    'Section=combat ' +
    'Note="Can use Hunter\'s Trick as a free action with an attack to also inflict shaken for 1d4 rd"',
  'Second Chance Strike':
    'Section=combat ' +
    'Note="Can use a Hunter\'s Trick as an immediate action to reroll a melee miss with a -5 penalty"',
  "Sic 'em":
    'Section=companion ' +
    'Note="Can use a Hunter\'s Trick as a swift action to give an animal companion an attack"',
  'Skill Sage':
    'Section=skill ' +
    'Note="Can use a Hunter\'s Trick as a free action to take the better of 2 rolls on a known skill"',
  "Stag's Leap":
    'Section=skill ' +
    'Note="Can use a Hunter\'s Trick as a free action to make a running jump from a standing start"',
  'Surprise Shift':
    'Section=combat ' +
    'Note="Can use a Hunter\'s Trick as a swift action to move 5\' without provoking AOO"',
  'Tangling Attack':
    'Section=combat ' +
    'Note="Can use a Hunter\'s Trick as a free action with an attack to also inflict entangled for 1 rd"',
  'Trick Shot':
    'Section=combat ' +
    'Note="Can use Hunter\'s Trick as a standard action to make a ranged attack that ignores concealment, soft cover, and partial cover"',
  'Uncanny Senses':
    'Section=skill ' +
    'Note="Can use a Hunter\'s Trick as an immediate action to gain +10 Perception for 1 rd"',
  'Upending Strike':
    'Section=combat ' +
    'Note="Can use a Hunter\'s Trick with an attack to make a free Trip attempt if it hits"',
  'Vengeance Strike':
    'Section=combat ' +
    'Note="Can use a Hunter\'s Trick as an immediate action to attack an adjacent foe who hits an ally"',
  // Spirit Ranger
  'Spirit Bond':
    'Section=magic ' +
    'Note=' +
      '"Can cast <i>Augury</i>%{levels.Ranger>11?\' in any terrain or <i>Divination</i> when in a favored terrain\':\'\'} and %{levels.Ranger//4} ranger spell%{levels.Ranger>7?\'s\':\'\'} when in a favored terrain once each per day" ' +
    'Spells="Augury","12:Divination" ' +
    'SpellAbility=Wisdom ' +
    'SpellLevel=levels.Ranger',
  'Wisdom Of The Spirits':
    'Section=magic Note="Has increased Spirit Bond effects"',
  // Urban Ranger
  'Blend In':
    'Section=skill ' +
    'Note="Can substitute Stealth for Disguise when in a favored community"',
  'Favored Community':
    'Section=combat,skill ' +
    'Note=' +
      '"%{combatNotes.favoredCommunity>1?\'Has \'+(combatNotes.favoredCommunity*2-1)+\' +2 Initiative bonuses distributed among %V communities\':\'+2 Initiative in a chosen community\'}",' +
      '"%{skillNotes.favoredCommunity>1?\'Has \'+(skillNotes.favoredCommunity*2-1)+\' +2 bonuses on Knowledge (Local), Perception, Stealth, and Survival distributed among %V communities and and leaves no trail in those communities\':\'+2 Knowledge (Local), Perception, Stealth, and survival in a chosen community and leaves no tracks in that community\'}"',
  'Invisibility Trick':
    'Section=magic ' +
    'Note="Can use a swift action to cast self <i>Greater Invisibility</i> %{wisdomModifier!=1?wisdomModifier+\' times\':\'once\'} per day" ' +
    'Spells="Greater Invisibility" ' +
    'SpellAbility=Wisdom ' +
    'SpellLevel=levels.Ranger',
  'Push Through':
    'Section=combat ' +
    'Note="Not slowed by difficult terrain and can move through spaces occupied by locals when in a favored community"',
  'Trapfinding':Pathfinder.FEATURES.Trapfinding,

  // Rogue
  // Talents
  'Assault Leader':
    'Section=combat ' +
    'Note="Can give an immediate attack to a flanking ally after missing a foe once per day"',
  'Befuddling Strike':
    'Section=combat ' +
    'Note="Successful Sneak Attacks also inflict -2 attacks on self for 1d4 rd"',
  'Camouflage (Rogue)':
    'Section=skill ' +
    'Note="1 min process using local foliage gives +4 Stealth in terrain that matches the foliage for the remainder of the day once per day; damage from an area acid, cold, or fire effect ends"',
  'Canny Observer':
    'Section=skill ' +
    'Note="+4 Perception to hear conversations and to find concealed and secret items"',
  'Charmer':
    'Section=skill ' +
    'Note="Can take the better of 2 Diplomacy rolls %{levels.Rogue>4?levels.Rogue//5+1+\' times\':\'once\'} per day"',
  'Coax Information':
    'Section=skill ' +
    'Note="Can use Bluff or Diplomacy instead of Intimidate to change a foe\'s actions"',
  'Combat Swipe':'Section=feature Note="Has the Improved Steal feature"',
  'Cunning Trigger':
    'Section=combat ' +
    'Note="Can use a swift action to trigger a self trap within 30\'"',
  'Distracting Attack (Rogue)':
    'Section=combat ' +
    'Note="Can forgo Sneak Attack damage to inflict flat-footed vs. a chosen ally (Uncanny Dodge negates)"',
  'Expert Leaper':
    'Section=skill ' +
    'Note="Can make running jumps from a standing start/Successful DC 15 Acrobatics negates 20\' of damage from deliberate falls"',
  'Fast Fingers':
    'Section=skill ' +
    'Note="Can take the better of 2 Sleight Of Hand rolls %{levels.Rogue>4?levels.Rogue//5+1+\' times\':\'once\'} per day"',
  'Fast Getaway':
    'Section=combat,skill ' +
    'Note=' +
      '"Can make an immediate %{speed}\' withdraw after a successful Sneak Attack",' +
      '"Can make an immediate %{speed}\' withdraw after a successful Sleight Of Hand"',
  'Fast Picks':
    'Section=skill ' +
    'Note="Can use a standard action to open a lock using Disable Device"',
  'Follow Clues':'Section=skill Note="Can use Perception to follow tracks"',
  'Guileful Polyglot':'Section=skill Note="+%V Language Count"',
  'Hard To Fool':
    'Section=skill ' +
    'Note="Can take the better of 2 Sense Motive rolls %{levels.Rogue>4?levels.Rogue//5+1+\' times\':\'once\'} per day"',
  'Honeyed Words':
    'Section=skill ' +
    'Note="Can take the better of 2 Bluff rolls %{levels.Rogue>4?levels.Rogue//5+1+\' times\':\'once\'} per day"',
  'Lasting Poison':
    'Section=combat ' +
    'Note="Can apply a poison to a weapon to last for 2 successful attacks; the targets gain +2 on their saves against it"',
  'Nimble Climber':
    'Section=skill ' +
    'Note="Can avoid a fall after a failed Climb check with a successful DC +10 Climb check"',
  'Offensive Defense':
    'Section=combat ' +
    'Note="Successful Sneak Attack gives self a +%{sneakAttack} dodge bonus to Armor Class for 1 rd"',
  'Peerless Maneuver':
    'Section=skill ' +
    'Note="Can take the better of 2 Acrobatics rolls %{levels.Rogue>4?levels.Rogue//5+1+\' times\':\'once\'} per day"',
  'Positioning Attack':
    'Section=combat ' +
    'Note="Can move 30\' without provoking AOO after a successful melee attack once per day, ending adjacent to the same foe"',
  'Powerful Sneak':
    'Section=combat ' +
    'Note="During a full attack action, can suffer -2 attacks to treat 1s as %{combatNotes.deadlySneak?3:2}s on Sneak Attack damage rolls"',
  'Quick Disguise':
    'Section=skill ' +
    'Note="Reduces the time needed to create an effective disguise to a full-rd action for minor details, or 1 min per change in gender, race, age, and size"',
  'Quick Trapsmith':
    'Section=skill ' +
    'Note="Can set a CR %{levels.Rogue//2} trap as a full-rd action"',
  'Snap Shot':
    'Section=combat ' +
    'Note="Can treat Initiative rolls as 20s to make ranged attacks during the surprise round"',
  "Sniper's Eye":
    'Section=combat ' +
    'Note="Can inflict ranged Sneak Attack damage on concealed foes within 30\'"',
  'Strong Impression':
    'Section=feature Note="Has the Intimidating Prowess feature"',
  'Survivalist':'Section=skill Note="Heal and Survival are class skills"',
  'Swift Poison':
    'Section=combat Note="Can apply poison to a weapon as a move action"',
  // Advanced Talents
  'Another Day':
    'Section=combat ' +
    'Note="Can take a 5\' step to avoid damage that would reduce hit points to 0 or negative once per day, suffering staggered for 1 rd afterward"',
  'Deadly Cocktail':
    'Section=combat ' +
    'Note="Can apply 2 different poisons or 2 doses of 1 poison, giving a +2 save DC and +50% frequency, to a weapon at once"',
  'Deadly Sneak':'Section=combat Note="Has increased Powerful Sneak effects"',
  'Entanglement Of Blades':
    'Section=combat ' +
    'Note="Successful Sneak Attack prevents the target from taking a 5\' step until the start of the next turn"',
  'Fast Tumble':
    'Section=skill ' +
    'Note="Suffers no Acrobatics penalty to move at full Speed through a threatened square without provoking an AOO"',
  'Frugal Trapsmith':
    'Section=skill Note="Can construct traps for 75% of the normal cost"',
  "Hunter's Surprise":
    'Section=combat ' +
    'Note="Can add Sneak Attack damage to successful attacks on an adjacent foe until the end of the next turn once per day"',
  'Knock-Out Blow':
    'Section=combat ' +
    'Note="Can forgo Sneak Attack damage to inflict unconsciousness for 1d4 rd (save Fortitude DC %{10+levels.Rogue//2+intelligenceModifier} inflicts staggered for 1 rd) once per day"',
  'Master Of Disguise':
    'Section=skill Note="Can gain +10 Disguise once per day"',
  'Redirect Attack':
    'Section=combat ' +
    'Note="Can use a free action to redirect a successful attack on self into a new attack on an adjacent creature once per day"',
  'Stealthy Sniper':
    'Section=skill Note="Reduces the sniping Stealth penalty to -10"',
  'Thoughtful Reexamining':
    'Section=skill ' +
    'Note="Can reroll Knowledge, Perception, or Sense Motive once per day"',
  // Acrobat
  'Expert Acrobat':
    'Section=skill ' +
    'Note="Suffers no armor penalty to Acrobatics, Climb, Fly, Sleight Of Hand, or Stealth in light armor/+2 Acrobatics and Fly when wearing no armor"',
  'Second Chance (Rogue)':
    'Section=skill ' +
    'Note="Can reroll Acrobatics, Climb, or Fly with a -5 penalty %{levels.Rogue>5?levels.Rogue//3+\' times\':\'once\'} per day"',
  // Burglar
  'Careful Disarm':
    'Section=skill ' +
    'Note="Disable Device springs a trap only on a failure by 10 or more, and a failure allows a +%{saveNotes.trapSense*2} bonus to avoid trap effects"',
  'Distraction (Rogue)':
    'Section=skill ' +
    'Note="Can use Bluff vs. Sense Motive to avoid detection after a failed Stealth"',
  // Cutpurse
  'Measure The Mark':
    'Section=skill ' +
    'Note="Knows the target\'s Perception roll before a Sleight Of Hand attempt and can attempt Bluff vs. Sense Motive to avoid detection after aborting Sleight Of Hand"',
  'Stab And Grab':
    'Section=combat ' +
    'Note="Successful attack with Sneak Attack or before the target acts in the surprise rd allows using Sleight Of Hand to steal from the target and inflicts -5 Perception to notice the theft"',
  // Investigator
  'Follow Up':
    'Section=skill ' +
    'Note="Can roll 2 Diplomacy checks to gather information, gaining info from both"',
  // Poisoner
  'Master Poisoner':
    'Section=skill ' +
    'Note="+%{levels.Rogue//2} Craft (Alchemy) with poisons and can use Craft (Alchemy) and 1 hr lab work to change the type of a poison"',
  'Poison Use':Pathfinder.FEATURES['Poison Use'],
  // Rake
  "Bravado's Blade":
    'Section=combat ' +
    'Note="Can forgo 1d6 HP of Sneak Attack damage to make an Intimidate check to demoralize; can forgo additional damage to gain +5 on the check for each 1d6 HP"',
  "Rake's Smile":'Section=skill Note="+%V Bluff/+%V Diplomacy"',
  // Scout
  "Scout's Charge":
    'Section=combat ' +
    'Note="Charge inflicts Sneak Attack damage (Uncanny Dodge negates)"',
  'Skirmisher (Rogue)':
    'Section=combat ' +
    'Note="First attack after a 10\' move inflicts Sneak Attack damage (Uncanny Dodge negates)"',
  // Sniper
  'Accuracy':
    'Section=combat ' +
    'Note="Reduces the range penalty on bow and crossbow attacks by half"',
  'Deadly Range':
    'Section=combat ' +
    'Note="+%{levels.Rogue//3*10}\' maximum range for Sneak Attack"',
  // Spy
  // Poison Use as above
  'Skilled Liar':'Section=skill Note="+%{levels.Rogue//2>?1} Bluff to deceive"',
  // Swashbuckler
  'Daring':
    'Section=save,skill ' +
    'Note=' +
      '"+%{levels.Rogue//3} vs. fear",' +
      '"+%V Acrobatics"',
  'Martial Training':
    'Section=feature,feature ' +
    'Note=' +
      // TODO: does randomize work with this?
      '"+1 Fighter Feat (Martial Weapon Proficiency)",' +
      '"Can choose the Combat Trick rogue talent twice"',
  // Thug
  'Brutal Beating':
    'Section=combat ' +
    'Note="Can forgo 1d6 HP Sneak Attack damage to inflict sickened for %{levels.Rogue//2} rd"',
  'Frightening':
    'Section=skill ' +
    'Note="Foes\' shaken condition from a successful Intimidate lasts +1 rd; can inflict frightened for 1 rd instead of shaken for 4 or more rd"',
  // Trapsmith
  // Careful Disarm as above
  'Trap Master':
    'Section=skill ' +
    'Note="Can bypass a trap with any successful Disable Device check and change which creatures can safely pass a magical trap"',

  // Sorcerer
  'Tremorsense':
    'Section=skill Note="R30\' Can sense creatures via ground vibrations"',
  // Bloodline Aquatic
  'Aquatic Adaptation (Sorcerer)':
    'Section=ability,combat,save,skill ' +
    'Note=' +
      '"Has a %{levels.Sorcerer>=15?60:30}\' swim Speed",' +
      '"+1 natural armor bonus to Armor Class",' +
      '"Has resistance 5 to cold",' +
      '"Has %{levels.Sorcerer>=15?60:30}\' Blindsense underwater"',
  'Aquatic Telepathy':
    'Section=magic,skill ' +
    'Note=' +
      '"Can cast <i>Suggestion</i> on aquatic, water, and swimming creatures %{charismaModifier} times per day%{levels.Sorcerer>=15?\' and <i>Demand</i> or <i>Greater Planar Ally</i> once per day\':\'\'}",' +
      '"R100\' Can communicate telepathically with aquatic, water, and swimming creatures" ' +
    'Spells="Suggestion","15:Demand","15:Greater Planar Ally" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Bloodline Aquatic':
    'Section=magic,magic,skill ' +
    'Note=' +
      '"+1 caster level on Water spells",' +
      '"Summoned aquatic, water, and swimming creatures gain +1 attack and damage",' +
      '"Swim is a class skill" ' +
    'Spells=' +
      '"3:Hydraulic Push","5:Slipstream","7:Aqueous Orb",' +
      '"9:Geyser","11:Control Water","13:Beast Shape IV",' +
      '"15:Summon Monster VII","17:Seamantle","19:World Wave" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Deep One':
    'Section=combat,magic,save,save,skill,skill ' +
    'Note=' +
      '"Has DR 10/piercing",' +
      '"Has continuous <i>Freedom Of Movement</i> effects",' +
      '"Has immunity to deep water pressure/Has resistance 20 to cold",' +
      '"Has the Evasion feature when underwater",' +
      '"Has 60\' Blindsense",' +
      '"Has 120\' Blindsight when underwater" ' +
    'Spells="Freedom Of Movement" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Dehydrating Touch':
    'Section=combat ' +
    'Note="Touch inflicts sickened for 1 rd and 1d6+%{levels.Sorcerer//2} HP nonlethal (lethal on oozes, plants, aquatic, and water creatures) %{charismaModifier+3} times per day"',
  'Raise The Deep':
    'Section=magic ' +
    'Note="Can raise water as per <i>Control Water</i>%{levels.Sorcerer>=20?\' with double the normal dimensions\':\'\'} even when no water is present for %{levels.Sorcerer} rd once per day" ' +
    'Spells="Control Water" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  // Bloodline Boreal
  'Blizzard (Sorcerer)':
    'Section=magic ' +
    'Note=' +
      '"Can use combined <i>Control Winds</i> and <i>Sleet Storm</i> effects centered on self once per day" ' +
    'Spells="Control Winds","Sleet Storm" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Bloodline Boreal':
    'Section=magic,skill ' +
    'Note=' +
      // N.B. incorporation of DC bonuses only works for school
      '"+1 Spell DC on cold spells",' +
      '"Survival is a class skill" ' +
    'Spells=' +
      '"3:Enlarge Person","5:Rage","7:Elemental Aura",' +
      '"9:Wall Of Ice","11:Cone Of Cold","13:Transformation",' +
      '"15:Giant Form I","17:Polar Ray","19:Meteor Swarm" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Child Of Ancient Winters':
    'Section=combat,feature,save,save ' +
    'Note=' +
      '"Immune to Sneak Attack and critical hits",' +
      '"Has the cold subtype",' +
      '"Has immunity to fatigue and exhaustion",' +
      '"Has vulnerability to fire"',
  'Cold Steel':
    'Section=magic ' +
    'Note="Gives a touched weapon or collection of 50 pieces of ammunition the <i>frost</i> property for %{levels.Sorcerer//2>?1} rd%{levels.Sorcerer>=9?\' or the <i>icy burst</i> property for \'+(levels.Sorcerer//4)+\' rd\':\'\'} %{charismaModifier+3} times per day"',
  'Icewalker':
    'Section=ability,magic,save ' +
    'Note=' +
      '"Can move across ice and snow at full Speed without leaving tracks",' +
      '"Can use <i>Spider Climb</i> effects at will on icy surfaces",' +
      '"Has resistance %V to cold" ' +
    'Spells="Spider Climb" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Snow Shroud':
    'Section=combat,magic,skill ' +
    'Note=' +
      '"Ignores concealment from snowy, icy, or foggy weather",' +
      '"Can use cold <i>Fire Shield</i> effects that inflict a 20% miss chance on attackers and give +%{levels.Sorcerer//2} Stealth in snowy or icy areas for %{levels.Sorcerer} rd %{levels.Sorcerer>16?(levels.Sorcerer-11)//3+\' times\':\'once\'} per day",' +
      '"Suffers no Perception penalty from snowy, icy, or foggy weather" ' +
    'Spells="Fire Shield" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  // Bloodline Deep Earth
  'Bloodline Deep Earth':
    'Section=magic,skill ' +
    'Note=' +
      '"+1 save DC on spells cast underground",' +
      '"Knowledge (Dungeoneering) is a class skill" ' +
    'Spells=' +
      '"3:Expeditious Excavation","5:Darkvision","7:Shifting Sand",' +
      '"9:Stoneskin","1:Spike Stones","13:Stone Tell",' +
      '"15:Repel Metal Or Stone","17:Earthquake","19:Clashing Rocks" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel="levels.Sorcerer"',
  'Crystal Shard':
    'Section=magic ' +
    'Note="Gives a touched metal or stone weapon or collection of 50 pieces of ammunition +2 attack and +2d6 HP damage vs. earth, ooze, stone, and metal creatures for 1 min %{levels.Sorcerer>=20?\'3 times\':levels.Sorcerer>=17?\'2 times\':\'once\'} per day"',
  'Earth Glide':
    // TODO: inline %V? Oracle min, Sorcerer min, Wizard rd
    'Section=ability ' +
    'Note="Can move through earth and stone at %{$\'features.Deep Earth\'?\'half\':\'full\'} Speed, leaving no trace, for %V per day"',
  'Rockseer':
    'Section=magic,skill,skill ' +
    'Note=' +
      '"Can see 20\' through 1\' of stone, 1\\" of metal, or 3\' of wood and dirt for %{levels.Sorcerer} rd per day",' +
      '"Has the Stonecunning %1",' +
      '"+2 Perception for unusual stonework"',
  'Strength Of Stone':
    'Section=ability,combat,combat,save ' +
    'Note=' +
      '"Suffers no penalty for squeezing through tight spaces",' +
      '"Has DR 10/adamantine",' +
      '"Immune to Bull Rush, Drag, Grapple, Reposition, and Trip maneuvers and Push and Pull effects when standing on ground",' +
      '"Has immunity to petrification"',
  'Tremor':
    'Section=combat ' +
    'Note="R30\' Shaking ground inflicts a +%{levels.Sorcerer+charismaModifier} CMB Trip %{charismaModifier+3} times per day"',
  // Bloodline Dreamspun
  'Bloodline Dreamspun':
    'Section=magic,skill ' +
    'Note=' +
      '"Casting targeted spells gives an insight bonus to Armor Class and saves vs. the target equal to half the spell level for 1 rd",' +
      '"Sense Motive is a class skill" ' +
    'Spells=' +
      '"3:Sleep","5:Augury","7:Deep Slumber",' +
      '"9:Divination","11:Dream","13:Shadow Walk",' +
      '"15:Vision","17:Moment Of Prescience","19:Astral Projection" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Combat Precognition':'Section=combat Note="+%V Initiative"',
  'Dreamshaper':
    'Section=magic ' +
    'Note="Can use <i>Modify Memory</i> or <i>Speak With Dead</i> effects (save Will DC %{10+levels.Sorcerer//2+charismaModifier} negates) %{levels.Sorcerer>=20?\'3 times\':levels.Sorcerer>=17?\'2 times\':\'once\'} per day" ' +
    'Spells="Modify Memory","Speak With Dead" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Eye Of Somnus':
    'Section=magic ' +
    'Note="Can use <i>Arcane Eye</i> effects once per day; can cause the sensor to halt and become visible to inflict <i>Symbol Of Sleep</i> effects" ' +
    'Spells="Arcane Eye","Symbol Of Sleep" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Lullaby':
    'Section=magic ' +
    'Note=' +
      '"Can use <i>Lullaby</i> effects that inflict -4 Will vs. sleep for 1 min %{charismaModifier+3} times per day" ' +
    'Spells="Lullaby" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Solipsism':
    'Section=magic ' +
    'Note="Can become incorporeal for %{levels.Sorcerer} min per day"',
  // Bloodline Protean
  'Avatar Of Chaos':
    'Section=magic,save ' +
    'Note=' +
      '"+2 save DC and spell penetration vs. lawful creatures",' +
      '"Has immunity to acid, petrification, and polymorph"',
  'Bloodline Protean':
    'Section=magic,skill ' +
    'Note=' +
      '"+4 dispel DC on transmutation and creation spells",' +
      '"Knowledge (Planes) is a class skill" ' +
    'Spells=' +
      '"3:Entropic Shield","5:Blur","7:Gaseous Form",' +
      '"9:Confusion","11:Major Creation","13:Disintegrate",' +
      '"15:Greater Polymorph","17:Polymorph Any Object","19:Shapechange" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Protean Resistances':
    'Section=save,save ' +
    'Note=' +
      '"Has resistance %V to acid",' +
      '"+%{levels.Sorcerer>=9?4:2} vs. polymorph, petrification, and transmutation"',
  'Protoplasm':
    'Section=magic ' +
    'Note="R30\' Hurled protoplasm inflicts entanglement and 1 HP acid per rd for 1d3 rd %{charismaModifier+3} times per day"',
  'Reality Wrinkle':
    'Section=combat ' +
    'Note="10\' radius inflicts a 20% miss chance on attacks from outside for %{levels.Sorcerer} rd per day"',
  'Spatial Tear':
    'Section=magic ' +
    'Note="Can use <i>Dimension Door</i> effects and invoke <i>Black Tentacles</i> on the starting location %{levels.Sorcerer>=20?\'2 times\':\'once\'} per day" ' +
    'Spells="Black Tentacles","Dimension Door" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  // Bloodline Serpentine
  'Bloodline Serpentine':
    'Section=magic,skill ' +
    'Note=' +
      '"Can affect animals, magical beasts, and monstrous humanoids with mind-affecting and language-dependent spells as if they were humanoids",' +
      '"Diplomacy is a class skill" ' +
    'Spells=' +
      '"3:Hypnotism","5:Delay Poison","7:Summon Monster III",' +
      '"9:Poison","11:Hold Monster","13:Mass Suggestion",' +
      '"15:Summon Monster VII","17:Irresistible Dance","19:Dominate Monster" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Den Of Vipers':
    'Section=magic ' +
    'Note=' +
      '"Can use <i>Creeping Doom</i> effects to summon serpents that inflict Constitution damage and entanglement once per day" ' +
    'Spells="Creeping Doom" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Scaled Soul':
    'Section=combat,feature,magic,save ' +
    'Note=' +
      '"Can use Serpent\'s Fang at will; its poison inflicts damage on a choice of ability",' +
      '"Has the shapechanger subtype",' +
      '"Can use <i>Alter Self</i> or <i>Beast Shape III</i> effects to become a reptilian humanoid or snake at will",' +
      '"Has immunity to poison and paralysis" ' +
    'Spells="Alter Self","Beast Shape III" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  "Serpent's Fang":
    'Section=combat ' +
    'Note="Can attack with %{levels.Sorcerer>=5?\'magical\':\'\'} fangs that inflict 1d%{features.Small?3:4}%{strengthModifier>0?\'+\'+strengthModifier:strengthModifier<0?strengthModifier:\'\'} HP, plus poison that inflicts 1%{levels.Sorcerer>=11?\'d4\':levels.Sorcerer>=5?\'d2\':\'\'} point%{levels.Sorcerer>=5?\'s\':\'\'} of Constitution damage per rd for 6 rd (save Fortitude DC %{10+levels.Sorcerer//2+constitutionModifier} negates; additional saves each rd end%{levels.Sorcerer>=7?\' after 2 successes\':\'\'}), for %{charismaModifier+3} rd per day"',
  'Serpentfriend':
    'Section=feature,magic ' +
    'Note=' +
      '"Has the Familiar feature with a viper",' +
      '"Can use <i>Speak With Animals</i> at will with reptiles" ' +
    'Spells="Speak With Animals" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Snakeskin':
    'Section=combat,save,skill ' +
    'Note=' +
      '"+%V natural armor bonus to Armor Class",' +
      '"+%{(levels.Sorcerer-1)//4} vs. poison",' +
      '"+%V Escape Artist"',
  // Bloodline Shadow
  'Bloodline Shadow':
    'Section=magic,skill ' +
    'Note=' +
      '"Casting a darkness or shadow spell gives +1 Stealth per spell level for 1d4 rd",' +
      '"Stealth is a class skill" ' +
    'Spells=' +
      '"3:Ray Of Enfeeblement","5:Darkvision","7:Deeper Darkness",' +
      '"9:Shadow Conjuration","11:Shadow Evocation","13:Shadow Walk",' +
      '"15:Power Word Blind","17:Greater Shadow Evocation","19:Shades" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Enveloping Darkness':
    'Section=magic ' +
    'Note="Can use entangling <i>Deeper Darkness</i> effects once per day" ' +
    'Spells="Deeper Darkness" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Nighteye':
    'Section=feature,feature ' +
    'Note=' +
      '"Has the Darkvision feature",' +
      '"+%{levels.Sorcerer>=9?60:30}\' Darkvision"',
  'Shadow Master (Sorcerer)':
    'Section=feature,magic ' +
    'Note=' +
      '"Suffers no vision penalty from natural or magical darkness",' +
      '"<i>Shadow Conjuration</i> and <i>Shadow Evocation</i> effects are 20% more real, and summoned creatures gain +4 Strength and +4 Constitution"',
  'Shadow Well':
    'Section=magic,skill ' +
    'Note=' +
      '"Can use <i>Dimension Door</i> effects in darkness or dim light to swap places with an ally within 60\'%{levels.Sorcerer>=13?\' or to swap 2 allies\':\'\'} %{levels.Sorcerer>=20?\'3 times\':levels.Sorcerer>=17?\'2 times\':\'once\'} per day",' +
      '"Can use Stealth while being observed when within 10\' of a shadow" ' +
    'Spells="Dimension Door" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Shadowstrike':
    'Section=combat ' +
    'Note="Touch inflicts 1d4 HP+%{levels.Sorcerer//2} nonlethal and dazzled for 1 min (Darkvision or Low-Light Vision HP only) %{charismaModifier+3} times per day"',
  // Bloodline Starsoul
  'Aurora Borealis':
    'Section=magic ' +
    'Note=' +
      '"Can use modified <i>Wall Of Fire</i> effects that inflict cold damage upon contact and fascinate %{levels.Sorcerer*2} HD of creatures within 10\' of a chosen side (save Will DC %{10+levels.Sorcerer//2+charismaModifier} negates) for %{levels.Sorcerer} rd per day" ' +
    'Spells="Wall Of Fire" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Bloodline Starsoul':
    'Section=magic,skill ' +
    'Note=' +
      '"Evocation spells inflict dazzled for 1 rd per spell level on those who fail their saves",' +
      '"Knowledge (Nature) is a class skill" ' +
    'Spells=' +
      '"3:Unseen Servant","5:Glitterdust","7:Blink",' +
      '"9:Call Lightning Storm","11:Overland Flight","13:Repulsion",' +
      '"15:Reverse Gravity","17:Greater Prying Eyes","19:Meteor Swarm" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Breaching The Gulf':
    'Section=magic,magic ' +
    'Note=' +
      '"+3 caster level on Teleportation spells",' +
      '"R30\' Can teleport the target into the void, inflicting 6d6 HP cold per rd and suffocation (save Will DC %{10+levels.Sorcerer//2+charismaModifier} negates; additional saves each rd end) once per day"',
  'Minute Meteors':
    'Section=magic ' +
    'Note="R30\' 5\' diameter, 30\' high cylinder inflicts 1d4%{levels.Sorcerer>1?\'+\'+levels.Sorcerer//2:\'\'} HP fire (save Reflex DC %{10+levels.Sorcerer//2+charismaModifier} negates) %{charismaModifier+3} times per day"',
  'Starborn':
    'Section=combat,feature,save ' +
    'Note=' +
      '"Regains 1 hit point per rd at night when outdoors",' +
      '"Suffers no vision penalty from natural or magical darkness",' +
      '"Has immunity to cold and blindness"',
  'Voidwalker':
    'Section=feature,save,save ' +
    'Note=' +
      '"Has the Low-Light Vision feature",' +
      '"Has resistance 5 to cold and fire",' +
      '"Does not need to breathe"',
  // Bloodline Stormborn
  'Bloodline Stormborn':
    'Section=magic,skill ' +
    'Note=' +
      // TODO: automate?
      '"+1 save DC on electricity and sonic spells",' +
      '"Knowledge (Nature) is a class skill" ' +
    'Spells=' +
      '"3:Shocking Grasp","5:Gust Of Wind","7:Lightning Bolt",' +
      '"9:Shout","11:Overland Flight","13:Chain Lightning",' +
      '"15:Control Weather","17:Whirlwind","19:Storm Of Vengeance" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Ride The Lightning':
    'Section=magic ' +
    'Note="Can use full-round actions to move %{speed*10}\' without provoking AOO each rd for %{levels.Sorcerer} rd once per day; inflicts Thunderbolt effects on creatures and objects along the path"',
  'Storm Lord':
    'Section=combat,save,skill ' +
    'Note=' +
      '"Can absorb damage from a foe\'s electricity or sonic attack to regain 1/3 as many hit points once per day",' +
      '"Has immunity to deafness, stunning, and wind effects",' +
      '"Has 120\' Blindsight against concealment by fog, mist, or weather"',
  'Stormchild':
    'Section=save,save,skill ' +
    'Note=' +
      '"Has resistance 5 to electricity and sonic",' +
      '"Treats wind effects as %{levels.Sorcerer>=9?\'2 steps\':\'1 step\'} less severe",' +
      '"Has 60\' Blindsense vs. concealment from fog, mist, and weather"',
  'Thunderbolt':
    'Section=magic ' +
    'Note="R120\' 5\' radius, 60\' high cylinder inflicts %{levels.Sorcerer}d6 HP, half electricity and half sonic, and deafened for 1 rd (save Reflex DC %{10+levels.Sorcerer//2+charismaModifier} half HP only) %{levels.Sorcerer>=20?\'3 times\':levels.Sorcerer>=17?\'2 times\':\'once\'} per day"',
  'Thunderstaff':
    'Section=magic ' +
    'Note="Touched weapon gains the <i>shock</i> property for %{levels.Sorcerer//2>?1} rd%{levels.Sorcerer>=9?\' or the <i>shocking burst</i> property for \'+(levels.Sorcerer//4)+\' rd\':\'\'} %{charismaModifier+3} times per day"',
  // Bloodline Verdant
  'Bloodline Verdant':
    'Section=magic,skill ' +
    'Note=' +
      '"Casting a personal spell gives a natural armor bonus to Armor Class equal to the spell level for 1d4 rd",' +
      '"Knowledge (Nature) is a class skill" ' +
    'Spells=' +
      '"3:Entangle","5:Barkskin","7:Speak With Plants",' +
      '"9:Command Plants","11:Wall Of Thorns","13:Transport Via Plants",' +
      '"15:Plant Shape III","17:Animate Plants","19:Shambler" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Massmorph':
    'Section=magic ' +
    'Note=' +
      '"Can use <i>Plant Growth</i> and <i>Diminish Plants</i> effects at will and <i>Tree Shape</i>%{levels.Sorcerer>=15?\' or <i>Plant Shape I\'+(levels.Sorcerer>=20?\'I\':\'\'):\'\'}</i> once per day" ' +
    'Spells=' +
      '"Diminish Plants","Plant Growth","Tree Shape","15:Plant Shape I",' +
      '"20:Plant Shape II" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Sorcerer',
  'Photosynthesis':
    'Section=save ' +
    'Note="+%{levels.Sorcerer>=9?4:2} vs. poison and sleep/Has no need to eat/2 hr of sleep gives the benefits of 8 hr"',
  'Rooting':
    'Section=magic ' +
    'Note="Can use a move action and reduce Speed to 5\' to regain 1 hit point per rd and gain a +4 natural armor bonus to Armor Class, +10 CMD vs. Bull Rush, Overrun, Reposition, and Trip, and 30\' Tremorsense, for %{levels.Sorcerer} min per day"',
  'Shepherd Of The Trees':
    'Section=combat,save,skill ' +
    'Note=' +
      '"+4 natural armor bonus to Armor Class",' +
      '"Has immunity to paralysis, poison, polymorph, sleep, and stunning",' +
      '"Has 30\' Tremorsense"',
  'Tanglevine':
    'Section=combat ' +
    'Note="Can use a standard action to make a R15\' +%{levels.Sorcerer+charismaModifier} CMB Disarm, Steal, or Trip maneuver %{charismaModifier+3} times per day"',

  // Wizard
  // Air School
  'Air Supremacy':
    'Section=magic,skill,skill ' +
    'Note=' +
      '"Can cast self <i>Feather Fall</i>%{levels.Wizard>=10?\', <i>Fly</i>, \':\'\'}%{levels.Wizard>=5?\' and <i>Levitate</i>\':\'\'} at will",' +
      '"+%V Fly",' +
      '"Automatically scores a natural 20 on Fly checks" ' +
    'Spells="Feather Fall","5:Levitate","10:Fly" ' +
    'SpellAbility=Intelligence ' +
    'SpellLevel=levels.Wizard',
  'Cyclone':
    'Section=combat ' +
    'Note="Creates a 10\' radius, %{10*levels.Wizard}\' high cylinder around self that negates ranged attacks, knocks flying creatures to the ground (save Fly DC %{10+levels.Wizard} negates), and bars passage to ground creatures (save Strength DC %{10+levels.Wizard} negates) for %{levels.Wizard} rd per day"',
  'Lightning Flash':
    'Section=combat ' +
    'Note="Inflicts 1d6+%{levels.Wizard//2} HP electricity and dazzled for 1d4 rd on creatures within 5\' (save Reflex DC %{10+levels.Wizard//2+intelligenceModifier} half HP only) %{intelligenceModifier+3} times per day"',
  // Earth School
  'Acid Cloud':
    'Section=combat ' +
    'Note="R30\' Creates a 5\' radius cloud that inflicts 1d6+%{levels.Wizard//2} HP acid and sickened for 1 rd on creatures that end their turns within (save Fortitude DC %{10+levels.Wizard//2+intelligenceModifier} half HP only) %{intelligenceModifier+3} times per day"',
  // Earth Glide as Sorcerer
  'Earth Supremacy':
    'Section=combat,magic ' +
    'Note=' +
      '"+1 attacks and damage when self and the target are both touching the ground/+%{2+levels.Wizard//5} CMD vs. Bull Rush, Drag, Overrun, Reposition, and Trip when touching the ground",' +
      '"Earth and stone do not block spell effects"',
  // Fire School
  'Dancing Flame':
    'Section=magic ' +
    'Note="Can move a nonmagical fire 30\', remove squares from the area of effect of a self instantaneous fire spell, or move an effect of a longer self fire spell, %{levels.Wizard//2} times per day"',
  'Fire Jet':
    'Section=combat ' +
    'Note="20\' line inflicts 1d6+%{levels.Wizard//2} HP fire and 1d6 HP fire in the next rd (save Reflex DC %{10+levels.Wizard//2+intelligenceModifier} half initial HP only; a successful DC 15 Reflex save on the second rd (+2 if rolling on the ground) negates the secondary damage) %{intelligenceModifier+3} times per day"',
  'Fire Supremacy':
    'Section=combat,save ' +
    'Note=' +
      '"Can use a swift action with an adjacent fire to inflict %{levels.Wizard//2>?1} HP fire on successful non-reach melee attackers for 1 rd",' +
      '"Has %{levels.Wizard>=20?\'immunity\':levels.Wizard>=10?\'resistance 10\':\'resistance 5\'} to fire"',
  // Water School
  'Cold Blast':
    'Section=combat ' +
    'Note="Inflicts 16d+%{levels.Wizard//2} HP cold and staggered for 1 rd on creatures within 5\' (save Reflex DC %{10+levels.Wizard//2+intelligenceModifier} half HP only) %{intelligenceModifier+3} times per day"',
  'Water Supremacy':
    'Section=ability,save,skill,skill ' +
    'Note=' +
      '"Has a %{speed}\' swim Speed",' +
      '"Can hold breath for %{constitution*4} rd",' +
      '"+%V Swim",' +
      '"Automatically scores a natural 20 on Swim checks"',
  'Wave':
    'Section=magic ' +
    'Note="Creates a %{5*levels.Wizard}\'x20\' wave that moves away 30\' per rd, douses normal fires, and knocks prone or carries away creatures (caster level vs. CMD; save Strength DC %{10+levels.Wizard//2+intelligenceModifier} each rd ends) for %{levels.Wizard//2} rd per day"',
  // Admixture School
  'Elemental Manipulation':
    'Section=magic ' +
    'Note="R30\' Changes the damage type of spells and supernatural effects of casters up to level %{levels.Wizard} and creatures with up to %{levels.Wizard} HD from acid, cold, electricity, and fire to one of the other choices for %{levels.Wizard} rd per day"',
  'Versatile Evocation':
    'Section=magic ' +
    'Note="Can change the damage type done by a self spell from acid, cold, electricity, or fire to one of the other choices %{intelligenceModifier+3} times per day"',
  // Banishment
  'Aura Of Banishment':
    'Section=combat ' +
    'Note="Creates a 30\' aura that staggers summoned creatures for 1 rd, then returns them to their home planes (save Will negates; additional saves each rd delay the banishment for 1 rd) for %{levels.Wizard} rd per day"',
  'Unstable Bonds':
    'Section=combat ' +
    'Note="Touch inflicts shaken and staggered on a summoned creature for %{levels.Wizard//2} rd %{intelligenceModifier+3} times per day"',
  // Controller School
  'Force Of Will':
    'Section=magic ' +
    'Note="R60\' Can %{levels.Wizard>=11?\'exchange thoughts with\':\'send thoughts to\'} charmed and dominated creatures%{levels.Wizard>=20 ? \'/Self enchantment spells affect the target for 1 rd even after a successful save\':\'\'}"',
  'Irresistible Demand':
    'Section=magic ' +
    'Note=' +
      '"Can use <i>Dominate Monster</i> effects on creatures up to %{levels.Wizard} HD (save Will DC %{10+levels.Wizard//2+intelligenceModifier} negates) for %{levels.Wizard} rd per day" ' +
    'Spells="Dominate Monster" ' +
    'SpellAbility=Intelligence ' +
    'SpellLevel=levels.Wizard',
  // Counterspell School
  'Counterspell Mastery':
    'Section=magic,magic ' +
    'Note=' +
      '"Has the Improved Counterspell feature",' +
      '"Can use an immediate action and a higher-level spell to counterspell %{levels.Wizard>9?(levels.Wizard-2)//4+\' times\':\'once\'} per day"',
  'Disruption':
    'Section=combat ' +
    'Note="Touch inflicts a requirement to succeed on a concentration check (DC 15 + 2x the spell level) to cast a spell or use a spell-like ability for %{levels.Wizard//2>?1} rd %{intelligenceModifier+3} times per day"',
  // Creation School
  'Create Gear':
    'Section=magic ' +
    'Note="Can create a %{levels.Wizard} lb simple item that lasts for 1 min %{intelligenceModifier+3} times per day"',
  "Creator's Will":
    'Section=magic ' +
    'Note=' +
      '"Can cast <i>%{levels.Wizard>=12 ? \'Major\' : \'Minor\'} Creation</i> %{levels.Wizard//2} times per day" ' +
    'Spells="Minor Creation","8:Major Creation" ' +
    'SpellAbility=Intelligence ' +
    'SpellLevel=levels.Wizard',
  // Enhancement School
  'Augment':
    'Section=magic ' +
    'Note="Touch gives +%{levels.Wizard>=10?4:2} to a chosen ability or a +%{1+levels.Wizard//5} stacking natural armor bonus to Armor Class for %{levels.Wizard//2>?1} rd %{intelligenceModifier+3} times per day"',
  'Perfection Of Self':
    'Section=ability ' +
    'Note="Can use a swift action to gain +%{levels.Wizard//2<?10} on choice of ability for 1 rd %{levels.Wizard} times per day"',
  // Foresight School
  'Foretell':
    'Section=combat ' +
    'Note="30\' radius gives allies +2 or foes -2 on ability checks, attacks, caster level checks, saves, and skill checks for %{levels.Wizard} rd per day"',
  'Prescience':
    'Section=combat ' +
    'Note="Can substitute a pre-rolled d20 value for any d20 roll within 1 rd %{intelligenceModifier+3} times per day"',
  // Generation School
  'Lingering Evocations':
    'Section=magic ' +
    'Note="Non-instantaneous evocation spells last an additional %{levels.Wizard//2>?1} rd%{levels.Wizard>=20 ? \'/Dispel checks vs. self evocation spells use the worse of 2 rolls\':\'\'}"',
  'Wind Servant':
    'Section=magic ' +
    'Note="Blows a %{levels.Wizard} lb object 30\' %{intelligenceModifier+3} times per day"',
  // Life School
  'Healing Grace':
    'Section=magic ' +
    'Note="Self targeted and area effect spells heal %{levels.Wizard>=20?3:levels.Wizard>=11?2:1} hit point%{levels.Wizard>=11?\'s\':\'\'} per spell level, distributed among the targets"',
  'Share Essence':
    'Section=magic ' +
    'Note="Touch gives 1d6+%{levels.Wizard//2} temporary hit points for 1 hr and inflicts equal HP nonlethal on self %{intelligenceModifier+3} times per day"',
  // Manipulator School
  'Beguiling Touch':
    'Section=magic ' +
    'Note=' +
      '"Touch inflicts <i>Charm Monster</i> effects for %{levels.Wizard//2} rd (save Will DC %{10+levels.Wizard//2+intelligenceModifier} negates; does not work on hostile creatures or those in combat) %{intelligenceModifier+3} times per day" ' +
    'Spells="Charm Monster" ' +
    'SpellAbility=Intelligence ' +
    'SpellLevel=levels.Wizard',
  'Shape Emotions':
    'Section=magic ' +
    'Note="30\' radius gives allies +4 saves vs. mind-affecting effects and reduction of fear by 1 step or inflicts -2 vs. mind-affecting effects on foes for %{levels.Wizard} rd per day"',
  // Phantasm School
  'Bedeviling Aura':
    'Section=combat ' +
    'Note="Inflicts half Speed, loss of AOO, and flanked on foes within 30\' for %{levels.Wizard} rd per day"',
  'Terror':
    'Section=combat ' +
    'Note="Touch causes a target with up to %{levels.Wizard} HD to provoke an AOO from self or an ally %{intelligenceModifier+3} times per day"',
  // Scryer School
  'Send Senses':
    'Section=magic ' +
    'Note="Can use <i>Clairaudience/Clairvoyance</i> effects on a visible location within %{levels.Wizard*10+100}\' for %{levels.Wizard//2>?1} rd %{intelligenceModifier+3} times per day" ' +
    'Spells="Clairaudience/Clairvoyance" ' +
    'SpellAbility=Intelligence ' +
    'SpellLevel=levels.Wizard',
  // Shadow School
  'Binding Darkness':
    'Section=magic ' +
    'Note="R30\' Ranged touch attack inflicts entanglement and concealment for %{1+levels.Wizard//5} rd (bright light halves the duration, and Darkvision negates the concealment) %{intelligenceModifier+3} times per day"',
  'Shadow Step':
    'Section=magic ' +
    'Note="Can teleport %{levels.Wizard*30}\' per day in 5\' increments, reappearing 5\' off target and inflicting a 20% miss chance on foes for 1 rd; including others uses an equal portion of the daily distance for each"',
  // Shapechange School
  'Battleshaping':
    'Section=combat ' +
    'Note="Can use a swift action to grow %{levels.Wizard>=11?\'2 choices\':\'a choice\'} of +%{levels.Wizard//4} natural weapons that allow claw, bite, or gore attacks for 1 rd %{intelligenceModifier+3} times per day"',
  // Teleportation School
  'Shift':
    'Section=magic ' +
    'Note=' +
      '"Can use <i>Dimension Door</i> effects to teleport %{levels.Wizard//2*5>?5}\' %{intelligenceModifier+3} times per day" ' +
    'Spells="Dimension Door" ' +
    'SpellAbility=Intelligence ' +
    'SpellLevel=levels.Wizard',
  // Undead School
  'Bolster':
    'Section=magic ' +
    'Note="Touched undead gains +%{1+levels.Wizard//5} attacks and saves, +2 turn resistance, and 1 temporary hit point per HD for %{levels.Wizard//2>?1} rd %{intelligenceModifier+3} times per day"',

  // Battle Herald
  // Banner as above
  'Complex Commands':
    'Section=combat ' +
    'Note="Can have 2 Inspiring Commands%{levels.Bard?\', or 1 Inspiring Command and 1 Bardic Performance,\':\'\'} active simultaneously"',
  // Demanding Challenge as above
  'Easy March':
    'Section=ability ' +
    'Note="R60\' Allies can hustle or force march without ill effects for %{inspiringCommandBonus} hr per day"',
  'Improved Leadership':
    'Section=feature Note="+%{inspiringCommandBonus} Leadership score"',
  'Inspire Greatness':Pathfinder.FEATURES['Inspire Greatness'],
  'Inspiring Command':
    'Section=combat,feature,skill ' +
    'Note=' +
      '"Can use a %{$\'levels.Battle Herald\'>4?\'swift\':\'move\'} action to begin an Inspiring Command and use Inspiring Command effects for %{2+charismaModifier+$\'levels.Battle Herald\'*2} rd per day",' +
      '"%V selections/Has the Inspire Courage feature",' +
      '"Can use Bardic Performance for Inspiring Command effects"',
  'Persistent Commands':
    'Section=combat ' +
    'Note="Can allow Inspiring Commands to continue for up to %{charismaModifier} rd while incapacitated"',
  'Teamwork Feat (Battle Herald)':'Section=feature Note="+1 Teamwork Feat"',
  'Voice Of Authority':
    'Section=combat,combat,skill ' +
    'Note=' +
      '"+%V Tactician level",' +
      '"Gives allies +%{$\'levels.Battle Herald\'} Perception and Sense Motive to hear commands and to interpret messages given using Bluff",' +
      '"+2 Diplomacy/+2 Intimidate"',
  // Inspiring Commands
  'Battle Magic':
    'Section=combat ' +
    'Note="R60\' Can use Inspiring Command to give an ally +%{inspiringCommandBonus} caster level and concentration checks"',
  'Inspire Hardiness':
    'Section=combat ' +
    'Note="R60\' Can use Inspiring Command to give allies DR %{inspiringCommandBonus}/-"',
  'Inspire Last Stand':
    'Section=combat ' +
    'Note="R30\' Can use Inspiring Command to allow allies with negative hit points to remain conscious, stable, staggered, and able to act and to give them Inspire Courage effects"',
  'Inspired Tactics':
    'Section=combat ' +
    'Note="R60\' Can use Inspiring Command to give allies a +%{inspiringCommandBonus} dodge bonus to Armor Class vs. combat maneuver AOO and +%{inspiringCommandBonus} CMB, CMD, and critical hit confirmation rolls"',
  'Keep Your Heads':
    'Section=combat ' +
    'Note="R60\' Can use Inspiring Command to give allies +%{inspiringCommandBonus} Will saves and concentration checks"',
  'None Shall Fall':
    'Section=combat ' +
    'Note="R60\' Can use Inspiring Command to restore 1d6 hit points to %{inspiringCommandBonus} allies and give them an additional +%{inspiringCommandBonus} save vs. poison"',
  'Pincer Maneuver':
    'Section=combat ' +
    'Note="R60\' Can use Inspiring Command to give allies +%{inspiringCommandBonus} attacks and damage when flanking and a +%{inspiringCommandBonus} dodge bonus to Armor Class vs. movement AOO"',
  'Rally':
    'Section=combat ' +
    'Note="R60\' Can use Inspiring Command to give allies an additional +%{inspiringCommandBonus} save vs. fear"',
  'Reveille':
    'Section=combat ' +
    'Note="R60\' Can use Inspiring Command to awaken allies and give them additional +%{inspiringCommandBonus} saves vs. exhaustion, fatigue, and sleep effects"',
  'Scatter':
    'Section=combat ' +
    'Note="R60\' Can use Inspiring Command to give %{inspiringCommandBonus} allies 20% concealment vs. ranged attacks for 1 rd after moving more than 5\'"',
  'Shake It Off':
    'Section=combat ' +
    'Note="R60\' Can use Inspiring Command to give an ally an additional +%{inspiringCommandBonus} save vs. an ongoing condition"',
  'Sound The Charge':
    'Section=combat ' +
    'Note="R60\' Can use Inspiring Command to give allies +%{inspiringCommandBonus} attacks and damage and +%{inspiringCommandBonus*5}\' Speed when charging"',
  'Sound The Retreat':
    'Section=combat ' +
    'Note="R60\' Can use Inspiring Command to give allies 50% concealment for 1 rd after a double move or withdraw action"',
  'Stand Firm (Battle Herald)':
    'Section=combat ' +
    'Note="Can use Inspiring Command to give allies +%{inspiringCommandBonus} CMD and Fortitude saves"',
  'Teamwork':
    'Section=combat ' +
    'Note="R60\' Can use Inspiring Command to give allies +%{inspiringCommandBonus} to aid another rolls and effects"',
  'Tuck And Roll':
    'Section=combat ' +
    'Note="Can use Inspiring Command to give allies +%{inspiringCommandBonus} Acrobatics and Reflex saves"',

  // Holy Vindicator
  'Bloodfire':
    'Section=combat ' +
    'Note="Using Channel Smite during Stigmata inflicts +1d6 HP, sickened, and 1d6 HP bleed per rd (save Will DC %{10 + channelLevel//2} HP only; additional saves each rd end)"',
  'Bloodrain':
    'Section=combat ' +
    'Note="Using Channel Energy during Stigmata inflicts +1d6 HP, sickened, and 1d6 HP bleed per rd (save Will DC %{10 + channelLevel//2} HP only; additional saves each rd end)"',
  'Channel Energy':Pathfinder.FEATURES['Channel Energy'],
  'Channel Smite':Pathfinder.FEATURES['Channel Smite'],
  'Divine Caster Level Bonus':Pathfinder.FEATURES['Divine Caster Level Bonus'],
  'Divine Judgment':
    'Section=combat ' +
    'Note="Can use an immediate action and expend a level 2 spell slot in response to reducing foe to negative hit points to inflict <i>Death Knell</i> effects; using a weapon with a x3 or x4 critical multiplier increases the save DC by +2 or +4" ' +
    'Spells="Death Knell" ' +
    'SpellAbility=Wisdom ' +
    'SpellLevel="levels.Holy Vindicator"',
  'Divine Retribution':
    'Section=combat ' +
    'Note="Can use an immediate action and expend a level 3 spell slot in response to scoring or suffering a critical hit to inflict <i>Bestow Curse</i> on the foe; using a weapon with a x3 or x4 critical multiplier increases the save DC by +2 or +4" ' +
    'Spells="Bestow Curse" ' +
    'SpellAbility=Wisdom ' +
    'SpellLevel=casterLevel',
  'Divine Wrath':
    'Section=combat ' +
    'Note="Can use an immediate action and expend a level 1 spell slot in response to scoring or suffering a critical hit to inflict <i>Doom</i> on the foe; using a weapon with a x3 or x4 critical multiplier increases the save DC by +2 or +4" ' +
    'Spells="Doom" ' +
    'SpellAbility=Wisdom ' +
    'SpellLevel=casterLevel',
  'Faith Healing':
    'Section=magic ' +
    'Note="Casting <i>Cure</i> spells on self restores %{$\'levels.Holy Vindicator\'>7?\'the maximum possible\':\'50% additional\'} hit points"',
  'Stigmata':
    'Section=combat ' +
    'Note="Can use a %{$\'levels.Holy Vindicator\'>9?\'swift\':$\'levels.Holy Vindicator\'>5?\'move\':\'standard\'} action and suffer %{$\'levels.Holy Vindicator\'//2} HP bleed per rd to become immune to other blood drain or bleed effects, use <i>Bleed</i> and <i>Stabilize</i> at will, and gain a +%{$\'levels.Holy Vindicator\'//2} sacred or profane bonus to a choice of attacks, damage, Armor Class, caster level checks, or saves" ' +
    'Spells="Bleed","Stabilize" ' +
    'SpellAbility=Wisdom ' +
    'SpellLevel=casterLevel',
  'Versatile Channel':
    'Section=combat ' +
    'Note="Can restrict Channel Energy effects to a 30\' cone or a 120\' line"',
  "Vindicator's Shield":
    'Section=combat ' +
    'Note="Can use Channel Energy with a shield to gain a +%{combatNotes.channelEnergy.1} sacred or profane bonus to Armor Class for 24 hr or until struck"',

  // Horizon Walker
  'Favored Terrain':Pathfinder.FEATURES['Favored Terrain'],
  'Master Of All Lands':
    'Section=combat,save,skill ' +
    'Note=' +
      '"+2 Favored Terrain bonus in all terrains",' +
      '"Automatically succeeds on natural temperature and weather saves, and allies within 60\' receive a +2 bonus on these saves, or +4 in a mastered terrain",' +
      '"+2 Favored Terrain bonus in all terrains"',
  'Terrain Mastery':
    'Section=feature,skill ' +
    'Note=' +
      '"%V selections",' +
      '"R30\' Can use a move action to give allies +2 Climb, Perception, Stealth, and Survival for %{wisdomModifier>?1} rd when in %{%V>1?%V+\' choices\':\'a choice\'} of favored terrains"',
  'Terrain Mastery (Aligned Plane (%alignment))':
     'Section=ability ' +
     'Note="Can use an immediate action to cause detection spells to report self alignment as %alignment"',
  'Terrain Mastery (Astral Plane)':
    'Section=ability ' +
    'Note="+30 fly Speed on planes with no gravity or subjective gravity"',
  'Terrain Mastery (Cold)':'Section=save Note="Has resistance 10 to cold"',
  'Terrain Mastery (Desert)':
    'Section=save Note="Exhaustion effects instead inflict fatigued"',
  'Terrain Mastery (Ethereal Plane)':
    'Section=combat ' +
    'Note="Suffers no miss chance from foe fog or mist concealment and only a 20% miss chance from total concealment"',
  'Terrain Mastery (Forest)':'Section=skill Note="+4 Stealth"',
  'Terrain Mastery (Jungle)':
    'Section=combat,skill ' +
    'Note=' +
      '"+4 CMD vs. grapple",' +
      '"+4 Escape Artist"',
  'Terrain Mastery (Mountain)':
    'Section=combat,skill ' +
    'Note=' +
      '"Retains Dexterity bonus to Armor Class when climbing",' +
      '"+4 Climb"',
  'Terrain Mastery (Plains)':
    'Section=ability ' +
    'Note="Suffers no Speed reduction from medium armor or a medium load"',
  'Terrain Mastery (Plane Of Air)':
    'Section=combat,skill ' +
    'Note=' +
      '"+1 attacks and damage vs. flying creatures",' +
      '"+4 Fly"',
  'Terrain Mastery (Plane Of Earth)':
    'Section=combat Note="Has DR 1/adamantine"',
  'Terrain Mastery (Plane Of Fire)':
    'Section=save Note="Has resistance 10 to fire"',
  'Terrain Mastery (Plane Of Water)':
    'Section=combat,feature,skill ' +
    'Note=' +
      '"+1 attacks and damage vs. swimming creatures",' +
      '"Can breathe water",' +
      '"+4 Swim"',
  'Terrain Mastery (Swamp)':'Section=skill Note="+4 Perception"',
  'Terrain Mastery (Underground)':
    'Section=combat Note="Has the Blind-Fight feature"',
  'Terrain Mastery (Urban)':'Section=skill Note="+4 Diplomacy"',
  'Terrain Mastery (Water)':
    'Section=combat,skill ' +
    'Note=' +
      '"+1 attacks and damage vs. swimming creatures",' +
      '"+4 Swim"',
  'Terrain Dominance':
    'Section=combat,feature,skill ' +
    'Note=' +
      '"Adds Favored Terrain bonuses to attacks and damage when dealing with creatures native to %{%V>1?%V+\' choices\':\'a choice\'} of favored terrains",' +
      '"%V selections",' +
      '"Adds Favored Terrain bonuses to Bluff, Knowledge, Perception, Sense Motive, and Survival when dealing with creatures native to %{%V>1?%V+\' choices\':\'a choice\'} of favored terrains"',
  'Terrain Dominance (Aligned Plane (%alignment))':
    'Section=combat ' +
    'Note="Weapons count as having an opposite alignment component or a special material for overcoming DR"',
  'Terrain Dominance (Astral Plane)':
    'Section=combat,magic ' +
    'Note=' +
      '"+1 attacks and damage vs. outsiders",' +
      '"Can use <i>Dimension Door</i> effects %{3+wisdomModifier} times per day" ' +
    'Spells="Dimension Door" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=level',
  'Terrain Dominance (Cold)':
    'Section=combat,save ' +
    'Note=' +
      '"+1 attacks and damage vs. cold creatures",' +
      '"Has resistance 20 to cold"',
  'Terrain Dominance (Desert)':
    'Section=save ' +
    'Note="Has resistance 10 to fire/Has immunity to fatigue"',
  'Terrain Dominance (Ethereal Plane)':
    'Section=magic ' +
    'Note="Can use <i>Ethereal Jaunt</i> effects once per day" ' +
    'Spells="Ethereal Jaunt" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=level',
  'Terrain Dominance (Forest)':
    'Section=magic ' +
    'Note=' +
      '"Can use <i>Hallucinatory Terrain</i> effects to create forest images %{3+wisdomModifier} times per day" ' +
    'Spells="Hallucinatory Terrain" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=level',
  'Terrain Dominance (Jungle)':
    'Section=magic ' +
    'Note="Can use <i>Charm Monster</i> effects on jungle creatures %{3+wisdomModifier} times per day" ' +
    'Spells="Charm Monster" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=level',
  'Terrain Dominance (Mountain)':'Section=combat Note="Has DR 2/adamantine"',
  'Terrain Dominance (Plains)':'Section=ability Note="+10 Speed"',
  'Terrain Dominance (Plane Of Air)':
    'Section=magic ' +
    'Note="Can use <i>Fly</i> effects %{3+wisdomModifier} times per day" ' +
    'Spells="Fly" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=level',
  'Terrain Dominance (Plane Of Earth)':
    'Section=skill Note="Has 30\' Tremorsense"',
  'Terrain Dominance (Plane Of Fire)':
    'Section=combat,save ' +
    'Note=' +
      '"+1 attacks and damage vs. fire creatures",' +
      '"Has resistance 20 to fire"',
  'Terrain Dominance (Plane Of Water)':
    'Section=ability Note="Can move freely underwater"',
  'Terrain Dominance (Swamp)':'Section=skill Note="Has 30\' Tremorsense"',
  'Terrain Dominance (Underground)':'Section=feature Note="+60\' Darkvision"',
  'Terrain Dominance (Urban)':
    'Section=magic ' +
    'Note="Can use <i>Charm Person</i> effects %{3+wisdomModifier} times per day" ' +
    'Spells="Charm Monster" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=level',
  'Terrain Dominance (Water)':'Section=ability Note="+20\' swim Speed"',

  // Master Chymist
  'Advanced Mutagen':
    'Section=feature ' +
    'Note="%V selection%{featureNotes.advancedMutagen>1?\'s\':\'\'}"',
  'Bomb-Thrower':'Section=combat Note="+%V Alchemist level for bomb damage"',
  'Brutality':
    'Section=combat ' +
    'Note="Inflicts +%{$\'levels.Master Chymist\'<7?2:$\'levels.Master Chymist\'<9?4:6} HP with simple weapons and natural attacks while in mutagenic form"',
  'Extract Level Bonus':
    'Section=magic ' +
    'Note="+%V Alchemist level for extract effects and extracts per day"',
  'Mutagenic Form':
    'Section=feature ' +
    'Note="Has an alternate humanoid form with its own personality and alignment"',
  'Mutate':
    'Section=feature ' +
    'Note="Can willingly assume mutagenic form %{$\'levels.Master Chymist\'<5?2:$\'levels.Master Chymist\'<8?3:$\'levels.Chymist\'<10?4:5} times per day, and consuming a mutagen also causes a transition; suffering a critical hit or a failed Fortitude save forces use of a daily transition in the next rd if any remain (save Will DC 25 negates)"',
  // Advanced Mutagens
  'Burly':
    'Section=ability,combat,skill ' +
    'Note=' +
      '"+%{$\'levels.Master Chymist\'//2} Strength and Constitution checks while in mutagenic form",' +
      '"+%{$\'levels.Master Chymist\'//2} CMB and CMD while in mutagenic form",' +
      '"+%{$\'levels.Master Chymist\'//2} Strength-based skill checks while in mutagenic form"',
  'Disguise':
    'Section=save ' +
    'Note="Successful DC 20 Will while in mutagenic form allows assuming normal appearance for 1 min; extending the duration requires additional saves each min with a cumulative +1 DC, and, once the effect ends, 10 min must pass before it can be used again"',
  'Draconic (Black) Mutagen':
    'Section=combat,save ' +
    'Note=' +
      '"60\' line inflicts 8d8 acid (DC %{10+$\'levels.Master Chymist\'+charismaModifier} Reflex half) once per transformation",' +
      '"Has resistance 20 to acid"',
  'Draconic (Blue) Mutagen':
    'Section=combat,save ' +
    'Note=' +
      '"60\' line inflicts 8d8 electricity (DC %{10+$\'levels.Master Chymist\'+charismaModifier} Reflex half) once per transformation",' +
      '"Has resistance 20 to electricity"',
  'Draconic (Brass) Mutagen':
    'Section=combat,save ' +
    'Note=' +
      '"60\' line inflicts 8d8 fire (DC %{10+$\'levels.Master Chymist\'+charismaModifier} Reflex half) once per transformation",' +
      '"Has resistance 20 to fire"',
  'Draconic (Bronze) Mutagen':
    'Section=combat,save ' +
    'Note=' +
      '"60\' line inflicts 8d8 electricity (DC %{10+$\'levels.Master Chymist\'+charismaModifier} Reflex half) once per transformation",' +
      '"Has resistance 20 to electricity"',
  'Draconic (Copper) Mutagen':
    'Section=combat,save ' +
    'Note=' +
      '"60\' line inflicts 8d8 acid (DC %{10+$\'levels.Master Chymist\'+charismaModifier} Reflex half) once per transformation",' +
      '"Has resistance 20 to acid"',
  'Draconic (Gold) Mutagen':
    'Section=combat,save ' +
    'Note=' +
      '"30\' cone inflicts 8d8 fire (DC %{10+$\'levels.Master Chymist\'+charismaModifier} Reflex half) once per transformation",' +
      '"Has resistance 20 to fire"',
  'Draconic (Green) Mutagen':
    'Section=combat,save ' +
    'Note=' +
      '"30\' cone inflicts 8d8 acid (DC %{10+$\'levels.Master Chymist\'+charismaModifier} Reflex half) once per transformation",' +
      '"Has resistance 20 to acid"',
  'Draconic (Red) Mutagen':
    'Section=combat,save ' +
    'Note=' +
      '"30\' cone inflicts 8d8 fire (DC %{10+$\'levels.Master Chymist\'+charismaModifier} Reflex half) once per transformation",' +
      '"Has resistance 20 to fire"',
  'Draconic (Silver) Mutagen':
    'Section=combat,save ' +
    'Note=' +
      '"30\' cone inflicts 8d8 cold (DC %{10+$\'levels.Master Chymist\'+charismaModifier} Reflex half) once per transformation",' +
      '"Has resistance 20 to cold"',
  'Draconic (White) Mutagen':
    'Section=combat,save ' +
    'Note=' +
      '"30\' cone inflicts 8d8 cold (DC %{10+$\'levels.Master Chymist\'+charismaModifier} Reflex half) once per transformation",' +
      '"Has resistance 20 to cold"',
  'Dual Mind':
    'Section=save,save ' +
    'Note=' +
      '"+2 Will",' +
      '"Gains an additional save vs. enchantment after 1 rd when at least 1 daily use of Mutate is available; success forces a form change"',
  'Evasion (Master Chymist)':
    'Section=save ' +
    'Note="Successful Reflex saves yield no damage instead of half while in mutagenic form"',
  'Extended Mutagen':
    'Section=magic Note="Mutagens have double the normal duration"',
  // Feral Mutagen as above
  'Furious Mutagen':
    'Section=magic ' +
    'Note="Feral Mutagen bite and claw damages increase by 1 die step"',
  // Grand Mutagen as Alchemist
  // Greater Mutagen as Alchemist
  'Growth Mutagen':
    'Section=feature Note="Mutagenic form increases size category by 1 step"',
  'Night Vision (Master Chymist)':
    'Section=feature ' +
    'Note="While in mutagenic form, has 60\' black and white vision in complete darkness and can see double the normal distance in poor light"',
  'Nimble':
    'Section=ability,combat,skill ' +
    'Note=' +
      '"+%{$\'levels.Master Chymist\'//2} Dexterity checks while in mutagenic form",' +
      '"+%{$\'levels.Master Chymist\'//2} Armor Class and CMD while in mutagenic form",' +
      '"+%{$\'levels.Master Chymist\'//2} Dexterity-based skill checks while in mutagenic form"',
  'Restoring Change':
    'Section=combat ' +
    'Note="Changing to or from mutagenic form restores 1d8+%{level} hit points"',
  'Scent (Master Chymist)':
    'Section=skill ' +
    'Note="Can detect creatures via smell while in mutagenic form"',

  // Master Spy
  'Art Of Deception':
    'Section=skill Note="+%V Bluff/+%V Disguise/+%V Sense Motive"',
  'Assumption':
    'Section=magic ' +
    'Note="Can use a full-rd action to copy the aura of a touched helpless creature, redirecting detection spells to self"',
  'Concealed Thoughts':
    'Section=save ' +
    'Note="Can control the surface thoughts revealed by mind-reading directed at self"',
  'Death Attack':Pathfinder.FEATURES['Death Attack'],
  'Elude Detection':
    'Section=magic ' +
    'Note="Can use <i>Nondetection</i> effects on self at will" ' +
    'Spells=Nondetection ' +
    'SpellAbility=Charisma ' +
    'SpellLevel="level"',
  'Fool Casting':
    'Section=save ' +
    'Note="Successful save vs. a control spell gives partial effects, dismissible at will, that make the spell appear successful"',
  'Glib Lie':
    'Section=save ' +
    'Note="Truth-detecting magic requires a successful DC %{$\'levels.Master Spy\'+15} caster level check to be effective"',
  'Hidden Mind':
    'Section=magic ' +
    'Note="Can use <i>Mind Blank</i> effects on self at will" ' +
    'Spells="Mind Blank" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=level',
  'Mask Alignment':
    'Section=save ' +
    'Note="Can cause alignment detection spells directed at self to report a chosen alignment or no alignment"',
  'Master Of Disguise (Master Spy)':
    'Section=skill ' +
    'Note="Can create a disguise in half the normal time and reduces the penalties for diguising as a different gender, race, age, or size by 1"',
  'Nonmagical Aura':
    'Section=magic ' +
    'Note="Can use <i>Magic Aura</i> effects to mask auras 2 times per day" ' +
    'Spells="Magic Aura" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=level',
  'Quick Change (Master Spy)':
    'Section=skill ' +
    'Note="Can assume a disguise in 2d4 rd, taking a %{$\'levels.Master Spy\'<8?-10:-5} penalty on the Disguise check"',
  'Shift Alignment':
    'Section=save ' +
    'Note="Can have alignment-specific magic effects affect self as a chosen alignment"',
  'Slippery Mind':Pathfinder.FEATURES['Slippery Mind'],
  // Sneak Attack as above
  'Superficial Knowledge':
    'Section=skill ' +
    'Note="Can make +%{$\'levels.Master Spy\'//2} untrained Knowledge and Profession checks related to assumed identity"',

  // Nature Warden
  'Animal Speech':
    'Section=magic ' +
    'Note="Can use <i>Speak With Animals</i> effects at will in a favored terrain and once per day elsewhere" ' +
    'Spells="Speak With Animals" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel="levels.Nature Warden"',
  // Divine Caster Level Bonus as above
  'Companion Bond (Nature Warden)':
    'Section=companion,companion ' +
    'Note=' +
      '"Has the Empathic Link feature",' +
      '"Companion shares Favored Terrain benefits"',
  'Companion Soul':
    'Section=companion,magic ' +
    'Note=' +
      '"Has increased Devotion effects",' +
      '"Can use <i>Scrying</i> effects on an animal companion once per day and <i>Raise Dead</i> effects on one via an 8 hr ritual" ' +
    'Spells="Scrying","Raise Dead" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel="levels.Nature Warden"',
  'Companion Walk':
    'Section=companion ' +
    'Note="Can share travel and polymorph spells with an animal companion"',
  'Favored Terrain':Pathfinder.FEATURES['Favored Terrain'],
  'Guarded Lands':
    'Section=feature ' +
    'Note="Can study %{wisdomModifier>1?wisdomModifier:\'a\'} mile-square area%{wisdomModifier>1?\'s\':\'\'} for 24 hr %{wisdomModifier>1?\'each\':\'\'} to gain a +2 Favored Enemy bonus against a chosen creature type and a +2 Favored Terrain bonus when within; allies within sight and hearing in a guarded land gain +2 Initiative"',
  'Ironpaw':
    'Section=companion,magic ' +
    'Note=' +
      '"Can use 1 hr processes to switch between a companion\'s Silverclaw benefits and DR %{$\'levels.Nature Warden\'}/cold iron and cold iron natural weapons",' +
      '"Can give summoned creatures DR %{$\'levels.Nature Warden\'}/cold iron and cold iron natural weapons instead of Silverclaw benefits"',
  'Mystic Harmony':
    'Section=combat ' +
    'Note="Adds half of favored terrain bonus to Armor Class when in a favored terrain"',
  'Natural Empathy':
    'Section=skill ' +
    'Note="+%V Wild Empathy checks when in a favored terrain/Can use Wild Empathy to demoralize animals%{$\'levels.Nature Warden\'>6?\', vermin,\':\'\'}%{$\'levels.Nature Warden\'>9?\' plant creatures,\':\'\'} and magical beasts%{$\'levels.Nature Warden\'>3?\' without penalty\':\'\'}"',
  'Plant Speech':
    'Section=magic ' +
    'Note="Can use <i>Speak With Plants</i> effects at will in a favored terrain and once per day elsewhere" ' +
    'Spells="Speak With Plants" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel="levels.Nature Warden"',
  'Silverclaw':
    'Section=companion,magic ' +
    'Note=' +
      '"Companion has DR %{$\'levels.Nature Warden\'}/silver, and its natural weapons are considered silver for overcoming DR",' +
      '"Summoned creatures have DR %{$\'levels.Nature Warden\'}/silver, and their natural weapons are considered silver for overcoming DR"',
  'Survivalist (Nature Warden)':
    'Section=combat,combat,skill ' +
    'Note=' +
      '"Suffers no penalty for improvised weapon use",' +
      '"Can use a 1 min process to give masterwork properties to an improvised weapon",' +
      '"Suffers no penalty for improvised tool use%{$\'levels.Nature Warden\'>9?\' and can use a 1 min process to give masterwork properties to an improvised tool\':\'\'}"',
  'Wild Stride':
    'Section=ability ' +
    'Note="Self and companion can move normally through natural hazards while in a favored terrain"',
  'Woodforging':
    'Section=magic ' +
    'Note="Can combine <i>Wood Shape</i> and <i>Ironwood</i> effects to create masterwork items once per day" ' +
    'Spells="Wood Shape","Ironwood" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel="levels.Nature Warden"',

  // Rage Prophet
  // Divine Caster Level Bonus as above
  'Enduring Rage':
    'Section=combat ' +
    'Note="Can expend a spell slot to extend rage for 1 rd per spell level"',
  'Greater Rage':Pathfinder.FEATURES['Greater Rage'],
  'Indomitable Caster':
    'Section=magic Note="+%{constitutionModifier} concentration checks"',
  'Rage Prophet Mystery':'Section=magic Note="Has access to additional spells"',
  'Ragecaster':
    'Section=magic ' +
    'Note="+%{levels.Barbarian} caster level during Moment Of Clarity%{$\'levels.Rage Prophet\'>6?\' and adds \'+(constitutionModifier+(combatNotes.mightyRage?4:combatNotes.greaterRage?3:2))+\' to spell DC during rage\':\'\'}"',
  'Raging Healer':
    'Section=magic Note="Can cast <i>Cure</i> spells on self during rage"',
  'Raging Spellstrength':
    'Section=magic Note="Can cast personal spells during rage"',
  'Savage Seer':'Section=combat Note="+%V Rage Power Level/+%V Mystery Level"',
  'Spirit Guardian':
    'Section=combat,magic ' +
    'Note=' +
      '"Can use %{combatNotes.spiritWarrior?\'an immediate\':\'a swift\'} action and expend 1 rd of rage to give armor and weapons the <i>ghost touch</i> property for 1 rd",' +
      '"Spirit Guide <i>Guidance</i> bonus increases to +%{$\'levels.Rage Prophet\'//(magicNotes.spiritWarrior?1:2)} vs. feys, outsiders, undead, or incorporeal creatures"',
  'Spirit Guide':
    'Section=magic ' +
    'Note="Can use <i>Dancing Lights</i>, <i>Ghost Sound</i>, and <i>Mage Hand</i> effects once per day and <i>Guidance</i> effects once per rage" ' +
    'Spells="Guidance","Dancing Lights","Ghost Sound","Mage Hand" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel="levels.Rage Prophet"',
  'Spirit Warrior':
    'Section=combat,magic ' +
    'Note=' +
      '"Has increased Spirit Guardian effects",' +
      '"Has increased Spirit Guardian effects"',

  // Stalwart Defender
  'Armor Class Bonus (Stalwart Defender)':
    'Section=combat Note="+%V dodge bonus to Armor Class"',
  'Damage Reduction':Pathfinder.FEATURES['Damage Reduction'],
  'Defensive Powers':'Section=feature Note="%V selections"',
  'Defensive Stance':
    'Section=combat ' +
    'Note="Can use a free action to become immobile and gain a +2 dodge bonus to Armor Class, +4 Strength, +4 Constitution, and +2 Will for %{$\'levels.Stalwart Defender\'*2+constitutionModifier+2} rd per 8 hr rest, suffering fatigued afterward for 2 rd per rd immobile; cannot enter Defensive Stance while raging or when fatigued or exhausted"',
  'Improved Uncanny Dodge':Pathfinder.FEATURES['Improved Uncanny Dodge'],
  'Last Word':
    'Section=combat ' +
    'Note="Can make an extra attack, inflicting double damage, when a hit to self results in negative hit points or unconsciousness once per day during Defensive Stance"',
  'Mobile Defense':
    'Section=combat Note="Can take a 5\' step each rd during Defensive Stance"',
  'Uncanny Dodge':Pathfinder.FEATURES['Uncanny Dodge'],
  // Defensive Powers
  'Bulwark':
    'Section=skill ' +
    'Note="+%{-(skillNotes.armorSkillCheckPenalty||0)} foe DC for Bluff and Acrobatics to avoid movement AOO during Defensive Stance"',
  'Clear Mind':Pathfinder.FEATURES['Clear Mind'],
  'Fearless Defense':
    'Section=save ' +
    'Note="Immune to shaken and frightened during Defensive Stance"',
  'Halting Blow':
    'Section=combat ' +
    'Note="Successful movement AOO halts foe during Defensive Stance"',
  'Immobile':
    'Section=combat ' +
    'Note="+%{$\'levels.Stalwart Defender\'} CMD vs. Bull Rush, Overrun, pulling, pushing, and Grapple movement during Defensive Stance"',
  'Increased Damage Reduction':
    Pathfinder.FEATURES['Increased Damage Reduction'],
  'Intercept':
    'Section=combat ' +
    'Note="Can use an immediate action to suffer the damage from an attack directed at an adjacent ally once per rd during Defensive Stance"',
  'Internal Fortitude':Pathfinder.FEATURES['Internal Fortitude'],
  'Mighty Resilience':
    'Section=combat ' +
    'Note="Can negate the extra damage and effects from a critical hit or Sneak Attack once per Defensive Stance"',
  'Renewed Defense':
    'Section=combat ' +
    'Note="Can use a standard action to regain %{$\'levels.Stalwart Defender\'//2}d8+%{constitutionModifier} hit points once per day during Defensive Stance"',
  'Roused Defense':
    'Section=combat ' +
    'Note="Can enter a Defensive Stance while fatigued, gaining immunity to fatigued while in it; suffers exhausted afterward for 10 min per rd immobile"',
  'Smash (Stalwart Defender)':
    'Section=combat ' +
    'Note="Can make an extra shield bash or slam attack that inflicts 1d%{size==\'Small\'?3:4}+%{strengthModifier//2} HP once per rd during Defensive Stance; this attack is made at +%{baseAttack-5} if part of a full attack action and gives a +2 bonus on attempts to break a grapple"',
  'Unexpected Strike':Pathfinder.FEATURES['Unexpected Strike'],

  // Feats
  'Additional Traits':'Section=feature Note="+2 Trait Count"',
  'Allied Spellcaster':
    'Section=magic ' +
    'Note="+2 to overcome spell resistance when an adjacent ally also has this feat, or +4 to overcome and +1 caster level for variable effects when the ally also has the same spell"',
  'Arcane Blast':
    'Section=magic ' +
    'Note="Can use a standard action and sacrifice a spell slot to make a R30\' ranged touch attack that inflicts 2d6 HP + 1d6 HP per slot level"',
  'Arcane Shield':
    'Section=magic ' +
    'Note="Can sacrifice a spell slot to gain a deflection bonus to Armor Class equal to the slot level for 1 rd"',
  'Arcane Talent':
    'Section=magic ' +
    'Note="Can use a chosen Talent0 spell as a spell-like ability 3 times per day"',
  'Aspect Of The Beast (Claws Of The Beast)':
    'Section=combat Note="Has claws that inflict 1d%{size==\'Small\'?3:4} HP"',
  'Aspect Of The Beast (Night Senses)':'Section=feature Note="%V"',
  "Aspect Of The Beast (Predator's Leap)":
    'Section=skill Note="Can make running jumps from a standing start"',
  'Aspect Of The Beast (Wild Instinct)':
    'Section=combat,skill ' +
    'Note=' +
      '"+2 Initiative",' +
      '"+2 Survival"',
  'Bashing Finish':
    'Section=combat ' +
    'Note="Can make a free Shield Bash after a melee critical hit"',
  'Bloody Assault':
    'Section=combat ' +
    'Note="Can suffer -5 attacks and combat maneuver checks until the start of the next turn to have hits also inflict 1d4 HP bleed per rd (magical healing or a DC 15 Heal ends)"',
  'Bodyguard':
    'Section=combat ' +
    'Note="Can use an AOO when an adjacent ally is attacked for an aid another action that gives it +2 Armor Class"',
  'Bouncing Spell':
    'Section=magic ' +
    'Note="Can cast a spell using a spell slot 1 level higher than normal to allow redirecting it to a second target if it fails to affect the first"',
  'Breadth Of Experience':
    'Section=skill,skill ' +
    'Note=' +
      '"+2 all Knowledge/+2 all Profession",' +
      '"Can use Knowledge and Profession untrained"',
  'Bull Rush Strike':
    'Section=combat ' +
    'Note="Can push a foe with a melee critical hit that exceeds its CMD"',
  'Charge Through':
    'Section=combat ' +
    'Note="Can attempt a free Overrun during a charge; failure ends the charge"',
  'Childlike':
    'Section=skill ' +
    'Note="Can take 10 on Bluff to appear innocent/Has +2 Disguise to impersonate a human child and ignores the normal penalties for impersonating a different race and age"',
  'Cloud Step':
    'Section=ability Note="Can walk %{levels.Monk//2*5<?50}\' on air for 1 rd"',
  'Cockatrice Strike':
    'Section=combat ' +
    'Note="A critical hit on a single unarmed strike petrifies a dazed, flat-footed, paralyzed, staggered, stunned, or unconscious foe (save Fortitude DC %{10 + level//2 + wisdomModifier} negates)"',
  'Combat Patrol':
    'Section=combat ' +
    'Note="Can use a full-round action to increase AOO threat area by %{baseAttack//5*5}\' until the beginning of the next turn"',
  'Cooperative Crafting':
    'Section=skill ' +
    'Note="Assisting another gives +2 Craft or Spellcraft and doubles the daily GP value of crafted items"',
  'Coordinated Defense':
    'Section=combat ' +
    'Note="+2 CMD, or +4 vs. larger foe, when an adjacent ally also has this feat"',
  'Coordinated Maneuvers':
    'Section=combat ' +
    'Note="+2 CMB, +2 CMD, and +4 to break a grapple when an adjacent ally also has this feat"',
  'Cosmopolitan':
    'Section=skill,skill ' +
    'Note=' +
      '"+2 Language Count",' +
      '"Choice of 2 Intelligence, Wisdom, or Charisma skills are class skills"',
  'Covering Defense':
    'Section=combat ' +
    'Note="Total defense action gives an adjacent ally a +%{armorClassShieldModifier} cover bonus to Armor Class until the beginning of the next turn"',
  'Crippling Critical':
    'Section=combat ' +
    'Note="Critical hits reduce the target\'s speed by half for 1 min (save Fortitude DC %{10+baseAttack} effects last for 1d4 rd)"',
  'Crossbow Mastery':
    'Section=combat ' +
    'Note="Can reload a crossbow as a free action without provoking AOO"',
  'Dastardly Finish':
    'Section=combat ' +
    'Note="Can deliver coups de grace to cowering or stunned targets"',
  'Dazing Assault':
    'Section=combat ' +
    'Note="Can suffer -5 attacks and combat maneuver checks until the start of the next turn to have hits also inflict dazed for 1 rd (save Fortitude DC %{baseAttack+10} negates)"',
  'Dazing Spell':
    'Section=magic ' +
    'Note="Can cast a damaging spell using a spell slot 3 levels higher than normal to have it also inflict dazed for a number of rd equal to the spell level (<b>save</b> negates&mdash;the spell save if it allows one and Will otherwise)"',
  'Deep Drinker':'Section=feature Note="Has increased Drunken Ki effects"',
  'Deepsight':'Section=feature Note="Extends Darkvision range to 120\'"',
  'Disarming Strike':
    'Section=combat ' +
    'Note="Can disarm a foe with a melee critical hit that exceeds its CMD"',
  'Disrupting Shot':
    'Section=combat ' +
     'Note="R30\' Successful readied ranged attacks inflict a +4 concentration DC on targets who are casting a spell"',
  'Disruptive Spell':
    'Section=magic ' +
    'Note="Can cast a spell using a spell slot 1 level higher than normal to inflict concentration checks on those affected when they use spells and spell-like abilities for 1 rd; the concentration DC equals the Disruptive Spell save DC plus the level of the spell or spell-like ability being used"',
  "Diviner's Delving":
    'Section=magic ' +
    'Note="Gives +2 checks to overcome divination SR and reduces by 1 the number of rd required for concentration divinations"',
  'Dreadful Carnage':
    'Section=combat ' +
    'Note="Can use a free action after reducing a foe to 0 or negative hit points to make an Intimidation check that demoralizes foes within 30\' who can see it"',
  'Duck And Cover':
    'Section=combat,save ' +
    'Note=' +
      '"+2 cover bonus to Armor Class vs. ranged if an adjacent ally with a shield also has this feat",' +
      '"Can use the rolled Reflex save die of an adjacent ally who also has this feat, suffering knocked prone (or staggered if already prone) afterward"',
  'Eagle Eyes':
    'Section=skill Note="Ignores -5 distance penalties on visual Perception"',
  'Eclectic':'Section=feature Note="Can choose an additional favored class"',
  'Ectoplasmic Spell':
    'Section=magic ' +
    'Note="Can cast a spell using a spell slot 1 level higher than normal to give it full effects vs. incorporeal and ethereal creatures"',
  'Eldritch Claws':
    'Section=combat ' +
    'Note="Natural weapons are considered magic and silver for overcoming DR"',
  'Elemental Focus (Acid)':
    'Section=magic ' +
    'Note="+%{1+($\'magicNotes.greaterElementalFocus(Acid)\'||0)} save DC on spells that inflict acid damage"',
  'Elemental Focus (Cold)':
    'Section=magic ' +
    'Note="+%{1+($\'magicNotes.greaterElementalFocus(Cold)\'||0)} save DC on spells that inflict cold damage"',
  'Elemental Focus (Electricity)':
    'Section=magic ' +
    'Note="+%{1+($\'magicNotes.greaterElementalFocus(Electricity)\'||0)} save DC on spells that inflict electricity damage"',
  'Elemental Focus (Fire)':
    'Section=magic ' +
    'Note="+%{1+($\'magicNotes.greaterElementalFocus(Fire)\'||0)} save DC on spells that inflict fire damage"',
  'Elemental Spell (Acid)':
    'Section=magic ' +
    'Note="Can cast a spell using a spell slot 1 level higher than normal to convert half or all of its damage to acid damage"',
  'Elemental Spell (Cold)':
    'Section=magic ' +
    'Note="Can cast a spell using a spell slot 1 level higher than normal to convert half or all of its damage to cold damage"',
  'Elemental Spell (Electricity)':
    'Section=magic ' +
    'Note="Can cast a spell using a spell slot 1 level higher than normal to convert half or all of its damage to electricity damage"',
  'Elemental Spell (Fire)':
    'Section=magic ' +
    'Note="Can cast a spell using a spell slot 1 level higher than normal to convert half or all of its damage to fire damage"',
  'Elven Accuracy':
    'Section=combat ' +
    'Note="Can reroll a bow attack that misses due to concealment"',
  'Enforcer':
    'Section=combat ' +
    'Note="Can use a free action after inflicting nonlethal damage with a melee weapon to make an Intimidation check; success frightens the target for 1 rd if the hit was critical and inflicts shaken for a number of rd equal to the damage"',
  'Expanded Arcana':
    'Section=magic Note="+%{$\'feats.Expanded Arcana\'} spells known, or +%{$\'feats.Expanded Arcana\'*2} of a lower level than maximum"',
  'Extra Bombs':
    'Section=combat Note="Can use Bombs an additional %V times per day"',
  'Extra Discovery':
    'Section=feature ' +
    'Note="+%V selection%{featureNotes.extraDiscovery>1?\'s\':\'\'}"',
  'Extra Hex':
    'Section=feature Note="+%V selection%{featureNotes.extraHex>1?\'s\':\'\'}"',
  'Extra Rage Power':
    'Section=feature ' +
    'Note="+%V selection%{featureNotes.extraRagePower>1?\'s\':\'\'}"',
  'Extra Revelation':
    'Section=feature ' +
    'Note="+%V selection%{featureNotes.extraRevelation>1?\'s\':\'\'}"',
  'Extra Rogue Talent':
    'Section=feature ' +
    'Note="+%V selection%{featureNotes.extraRogueTalent>1?\'s\':\'\'}"',
  'Fast Drinker':'Section=feature Note="Has increased Drunken Ki effects"',
  'Fast Healer':
    'Section=combat ' +
    'Note="Regains %{constitutionModifier//2>?1} additional hit point%{constitutionModifier>3?\'s\':\'\'} from natural or magical healing"',
  'Favored Defense':
    'Section=combat ' +
    'Note="Adds half of favored enemy bonus to Armor Class and CMD vs. %{$\'feats.Favored Defense\'} chosen favored %{$\'feats.Favored Defense\'>1?\'enemies\':\'enemy\'}"',
  'Fight On':
    'Section=combat ' +
    'Note="Can gain %{constitutionModifier} temporary hit points for 1 min when brought to 0 or negative hit points once per day"',
  // From Bestiary; needed for Eagle Totem
  'Flyby Attack':
    'Section=combat Note="Can take a standard action during a fly move"',
  'Focused Shot':
    'Section=combat ' +
    'Note="Standard action bow and crossbow attacks within 30\' inflict +%{intelligenceModifier} HP"',
  'Focused Spell':
    'Section=magic ' +
    'Note="Can cast a multi-target spell using a spell slot 1 level higher than normal to inflict +2 save DC on a chosen target"',
  'Following Step':
    'Section=combat ' +
    'Note="Can use Step Up to move 10\', and using Step Up does not impose a loss of movement during the next turn"',
  'Furious Focus':
    'Section=combat ' +
    'Note="Suffers no penalty on the first attack when using a two-handed Power Attack"',
  'Gang Up':
    'Section=combat ' +
    'Note="Always considered flanking when two allies threaten the same foe"',
  'Gnome Trickster':
    'Section=magic ' +
    'Note="Can cast <i>Mage Hand</i> and <i>Prestidigitation</i> once per day" ' +
    'Spells="Mage Hand","Prestidigitation" ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=level',
  'Go Unnoticed':
    'Section=combat ' +
    'Note="Can use Stealth to hide from flat-footed foes during the first rd of combat"',
  'Greater Blind-Fight':
    'Section=combat Note="Has increased Improved Blind-Fight effects"',
  'Greater Dirty Trick':
    'Section=combat,combat ' +
    'Note=' +
      '"Has increased Improved Dirty Trick effects",' +
      '"Dirty Trick condition requires a standard action to remove, and the penalty lasts for 1d4 rd + 1 rd for every 5 by which the attack exceeds the target CMD"',
  'Greater Drag':
    'Section=combat,combat ' +
    'Note=' +
      '"Has increased Improved Drag effects",' +
      '"Drag target provokes ally AOO"',
  'Greater Elemental Focus (Acid)':
    'Section=magic Note="Has increased Elemental Focus (Acid) effects"',
  'Greater Elemental Focus (Cold)':
    'Section=magic Note="Has increased Elemental Focus (Cold) effects"',
  'Greater Elemental Focus (Electricity)':
    'Section=magic Note="Has increased Elemental Focus (Electricity) effects"',
  'Greater Elemental Focus (Fire)':
    'Section=magic Note="Has increased Elemental Focus (Fire) effects"',
  'Greater Reposition':
    'Section=combat,combat ' +
    'Note=' +
      '"Has increased Improved Reposition effects",' +
      '"Reposition target provokes ally AOO"',
  'Greater Shield Specialization (Buckler)':
    'Section=combat,combat ' +
    'Note=' +
      '"Has increased Shield Specialization (Buckler) effects",' +
      '"Can negate a foe critical hit once per day"',
  'Greater Shield Specialization (Heavy)':
    'Section=combat,combat ' +
    'Note=' +
      '"Has increased Shield Specialization (Heavy) effects",' +
      '"Can negate a foe critical hit once per day"',
  'Greater Shield Specialization (Light)':
    'Section=combat,combat ' +
    'Note=' +
      '"Has increased Shield Specialization (Light) effects",' +
      '"Can negate a foe critical hit once per day"',
  'Greater Shield Specialization (Tower)':
    'Section=combat,combat ' +
    'Note=' +
      '"Has increased Shield Specialization (Tower) effects",' +
      '"Can negate a foe critical hit once per day"',
  'Greater Steal':
    'Section=combat,combat ' +
    'Note=' +
      '"Has increased Improved Steal effects",' +
      '"Target does not notice a successful Steal until after combat or until it tries to use the item"',
  'Groundling':
    'Section=magic ' +
    'Note="Can use <i>Speak With Animals</i> with burrowing animals at will"',
  'Heroic Defiance':
    'Section=save ' +
    'Note="Can delay the effects of a harmful condition until the end of the next turn once per day"',
  'Heroic Recovery':
    'Section=save ' +
    'Note="Can roll an additional Fortitude save toward ending a harmful condition once per day"',
  'Improved Blind-Fight':
    'Section=combat ' +
    'Note="Suffers no miss chance from foe concealment%{$\'combatNotes.greaterBlind-Fight\'?\' and 20% from total concealment\':\'\'}, and located unseen attackers%{$\'combatNotes.greaterBlind-Fight\'?\'\':\\" within 30\'\\"} gain no advantages on ranged attacks"',
  'Improved Dirty Trick':
    'Section=combat ' +
    'Note="Can attempt a Dirty Trick without provoking AOO/+%{combatNotes.greaterDirtyTrick?4:2} Dirty Trick CMB and CMD"',
  'Improved Drag':
    'Section=combat ' +
    'Note="Can attempt a Drag without provoking AOO/+%{combatNotes.greaterDrag?4:2} Drag CMB and CMD"',
  'Improved Ki Throw':
    'Section=combat ' +
    'Note="Can use Ki Throw for a -4 Bull Rush on another creature"',
  'Improved Reposition':
    'Section=combat ' +
    'Note="Can attempt a Reposition without provoking AOO/+%{combatNotes.greaterReposition?4:2} reposition CMB and CMD"',
  'Improved Second Chance':
    'Section=combat ' +
    'Note="Can attempt any remaining attacks of a full-attack action after using Second Chance, suffering a -5 penalty to each"',
  'Improved Share Spells':
    'Section=companion ' +
    'Note="Can share non-instantaneous self spells with companion, reducing the duration by half; effects on the companion end if it moves more than 5\' away"',
  'Improved Sidestep':'Section=combat Note="Has increased Sidestep effects"',
  'Improved Steal':
    'Section=combat ' +
    'Note="Can attempt a Steal without provoking AOO/+%{combatNotes.greaterSteal?4:2} Steal CMB and CMD"',
  'Improved Stonecunning':
    'Section=skill Note="Has increased Stonecunning effects"',
  "In Harm's Way":
    'Section=combat ' +
    'Note="Can suffer all the damage from an attack aimed at an adjacent ally when using aid another to improve the ally\'s Armor Class"',
  'Intensified Spell':
    'Section=magic ' +
    'Note="Can cast a spell using a spell slot 1 level higher than normal to raise the spell damage cap by 5 HD"',
  'Ironguts':
    'Section=save,skill ' +
    'Note=' +
      '"+2 vs. ingested poisons, nauseated, and sickened",' +
      '"+2 Survival to find food for self"',
  'Ironhide':'Section=combat Note="+1 natural armor bonus to Armor Class"',
  'Keen Scent':'Section=skill Note="Has the Scent feature"',
  'Ki Throw':
    'Section=combat ' +
    'Note="Successful unarmed Trip against a %{size} or smaller creature allows throwing the target into an adjacent unoccupied square without provoking AOO"',
  'Leaf Singer':
    'Section=skill ' +
    'Note="Doubles the range or area of effect of audible Bardic Performance in forests/+2 Bardic Performance DC vs. feys"',
  'Light Step':
    'Section=ability ' +
    'Note="Treats difficult terrain as normal terrain in natural environments"',
  'Lingering Performance':
    'Section=skill ' +
    'Note="Bardic Performance effects continue for 2 rd after the performance ends; starting a new Bardic Performance ends"',
  'Lingering Spell':
    'Section=magic ' +
    'Note="Can cast an instantaneous spell using a spell slot 1 level higher than normal to have its effects last until the start of the next turn"',
  'Lookout':
    'Section=combat ' +
    'Note="When an adjacent ally also has this feat, allows taking a full-rd action or a move and standard action during the surprise round when both self and the ally can act; if only the ally can act, allows taking a surprise round action immediately after the ally"',
  'Low Profile':
    'Section=combat ' +
    'Note="+1 dodge bonus to Armor Class vs. ranged attacks/Does not provide others with soft cover vs. ranged attacks"',
  'Lucky Halfling':
    'Section=save Note="R30\' Can reroll an ally saving throw once per day"',
  'Major Spell Expertise':
    'Section=magic ' +
    'Note="Can use %{$\'features.Major Spell Expertise\'} chosen spell%{$\'features.Major Spell Expertise\'>1?\'s\':\'\'} of up to level 5 as %{$\'features.Major Spell Expertise\'>1?\'spell-like abilities\':\'a spell-like ability\'} 2 times per day"',
  'Master Alchemist':
    'Section=skill,skill ' +
    'Note=' +
      '"+2 Craft (Alchemy)",' +
      '"Can create %{intelligenceModifier>?1} potion dose%{intelligenceModifier>1?\'s\':\'\'} simultaneously/Can use an alchemical item\'s GP value directly, instead of multiplying it by 10, when determining Crafting progress"',
  'Merciful Spell':
    'Section=magic Note="Can cast spells to inflict nonlethal damage"',
  'Minor Spell Expertise':
    'Section=magic ' +
    'Note="Can use %{$\'features.Minor Spell Expertise\'} chosen level 1 spell%{$\'features.Minor Spell Expertise\'>1?\'s\':\'\'} as %{$\'features.Minor Spell Expertise\'>1?\'spell-like abilities\':\'a spell-like ability\'} 2 times per day"',
  'Missile Shield':
    'Section=combat ' +
    'Note="Can use a shield to deflect a ranged hit once per rd"',
  'Mounted Shield':
    'Section=combat ' +
    'Note="+%V mount Armor Class%{combatNotes.mountedCombat?\' and Ride checks to negate a hit on mount\':\'\'}"',
  'Mounted Skirmisher':
    'Section=combat ' +
    'Note="Can take a full-attack action after mount moves its Speed"',
  'Outflank':
    'Section=combat ' +
    'Note="Gains an additional +2 flanking bonus when the flanking ally also has this feat, and a critical hit gives the ally an AOO"',
  'Paired Opportunists':
    'Section=combat ' +
    'Note="+4 AOO when an adjacent ally also has this feat, and can make an AOO after the ally when both threaten the same foe"',
  'Parry Spell':
    'Section=magic Note="Countered spells turn back on their casters"',
  'Parting Shot':
    'Section=combat ' +
    'Note="Can make a ranged attack during a withdraw action once per encounter"',
  'Pass For Human':
    'Section=skill ' +
    'Note="+10 Disguise to pass as human and can take 10 on the check"',
  // Perfect Strike as above
  'Persistent Spell':
    'Section=magic ' +
    'Note="Can cast a spell using a spell slot 2 levels higher than normal to force the target to take the worse of 2 saving throws"',
  // Point-Blank Master as above
  'Practiced Tactician':'Section=combat Note="Has increased Tactician effects"',
  'Precise Strike':
    'Section=combat ' +
    'Note="Inflicts +1d6 HP damage when a flanking ally also has this feat"',
  'Preferred Spell':
    'Section=magic ' +
    'Note="Can choose %V spell%{magicNotes.preferredSpells>1?\'s\':\'\'} that can be cast in place of a prepared spell"',
  'Pushing Assault':
    'Section=combat ' +
    'Note="Successful Power Attack can push the target 5\', or 10\' on a critical hit, instead of inflicting additional damage"',
  'Racial Heritage':
    'Section=feature ' +
    'Note="Counts as both human and a chosen race for racial effects"',
  'Raging Vitality':
    'Section=combat ' +
    'Note="+2 Constitution during rage, and rage continues while unconscious"',
  'Ray Shield':
    'Section=combat ' +
    'Note="Can use a shield to absorb damage from a ranged touch attack hit once per rd"',
  'Razortusk':
    'Section=combat ' +
    'Note="Bite inflicts 1d4%{strengthModifier>0?\'+\'+strengthModifier:strengthModifier<0?strengthModifier:\'\'} HP, or 1d4%{strengthModifier>1?\'+\'+strengthModifier//2:strengthModifier<-1?strengthModifier:\'\'} HP as part of a full-attack action"',
  'Reach Spell':
    'Section=magic ' +
    // TODO check wording
    'Note="Can cast a spell with increased range; requires using a spell slot 1 level higher than normal per range increment increase"',
  'Rending Claws':
    'Section=combat ' +
    'Note="Second claw hit in a turn inflicts +1d6 HP once per rd"',
  'Repositioning Strike':
    'Section=combat ' +
    'Note="Can Reposition a foe with a melee critical hit that exceeds its CMD"',
  'Saving Shield':
    'Section=combat ' +
    'Note="Can use an immediate reaction with a shield to give an adjacent ally a +2 shield bonus to Armor Class"',
  'Second Chance':
    'Section=combat ' +
    'Note="Can forgo the additional attacks of a full-attack action to reroll a miss on the first attack"',
  'Selective Spell':
    'Section=magic ' +
    // Can't incorporate ability modifier value, since feat can be applied to
    // spells from different sources.
    'Note="Can cast an instantaneous spell with an area effect using a spell slot 1 level higher than normal to protect creatures in area from damage"',
  'Shadow Strike':
    'Section=combat ' +
    'Note="Can inflict precision damage on targets with concealment"',
  'Shared Insight':
    'Section=skill ' +
    'Note="R30\' Can use a move action to give allies +2 Perception for %{wisdomModifier>?1} rd"',
  'Sharp Senses':'Section=skill Note="Has increased Keen Senses effects"',
  'Shield Of Swings':
    'Section=combat ' +
    'Note="Can reduce two-handed weapon full-attack action damage by half to gain a +4 shield bonus to Armor Class and CMD"',
  'Shield Specialization (Buckler)':
    'Section=combat,combat ' +
    'Note=' +
      '"+%V CMD",' +
      '"+%{$\'combatNotes.greaterShieldSpecialization(Buckler)\'?4:2} Armor Class vs. critical confirmation"',
  'Shield Specialization (Heavy)':
    'Section=combat,combat ' +
    'Note=' +
      '"+%V CMD",' +
      '"+%{$\'combatNotes.greaterShieldSpecialization(Heavy)\'?4:2} Armor Class vs. critical confirmation"',
  'Shield Specialization (Light)':
    'Section=combat,combat ' +
    'Note=' +
      '"+%V CMD",' +
      '"+%{$\'combatNotes.greaterShieldSpecialization(Light)\'?4:2} Armor Class vs. critical confirmation"',
  'Shield Specialization (Tower)':
    'Section=combat,combat ' +
    'Note=' +
      '"+%V CMD",' +
      '"+%{$\'combatNotes.greaterShieldSpecialization(Tower)\'?4:2} Armor Class vs. critical confirmation"',
  'Shield Wall':
    'Section=combat ' +
    'Note="+1 shield bonus to Armor Class when an adjacent ally also has this feat and a buckler or light shield, or +2 if the ally has a heavy or tower shield"',
  'Shielded Caster':
    'Section=magic ' +
    'Note="+4 concentration when an adjacent ally also has this feat and no shield, +5 if the ally has a buckler or light shield, or +6 if the ally has a heavy or tower shield; a foe who has Disruptive or a similar feature reduces the bonus by half"',
  'Sickening Spell':
    'Section=magic ' +
    'Note="Can cast a damaging spell using a spell slot 2 levels higher than normal to have it also inflict sickened for a number of rd equal to the spell level (<b>save</b> negates&mdash;the spell save if it allows one and Fortitude otherwise)"',
  'Sidestep':
    'Section=combat ' +
    'Note="Can move 5\' after a foe miss, staying within its threatened area, without provoking AOO%{combatNotes.improvedSidestep?\'\':\\"; requires forgoing a 5\' step or subtracting 5\' from movement during the next turn\\"}"',
  'Smash':
    'Section=ability,combat ' +
    'Note=' +
      '"+5 Strength checks to force doors",' +
      '"Attacks on inanimate, unattended objects ignore 5 points of hardness"',
  'Smell Fear':
    'Section=skill ' +
    'Note="+4 Perception to smell shaken, frightened, and panicked creatures, and can use Perception instead of Sense Motive with such creatures"',
  'Sociable':
    'Section=skill ' +
    'Note="R30\' Can use a move action to give allies +2 Diplomacy for %{charismaModifier>?1} rd"',
  'Spell Perfection':
    'Section=magic ' +
    'Note="Can use a metamagic feat for a chosen spell without changing its level or casting time, and the spell gains double bonuses from other feats"',
  'Spider Step':
    'Section=ability ' +
    'Note="Can move %{levels.Monk//2*5<?50}\' across walls, ceilings, and unsupportive surfaces for 1 rd"',
  'Stabbing Shot':
    'Section=combat ' +
    'Note="Can use the first bow attack of a full-attack action to stab and push an adjacent foe 5\'; all attacks suffer a -2 penalty"',
  'Steel Soul':'Section=save Note="Has increased Hardy effects"',
  'Step Up And Strike':
    'Section=combat ' +
    'Note="Can make a melee AOO after using Step Up or Following Step"',
  'Stone Sense':
    'Section=feature ' +
    'Note="10\' Tremorsense allows detecting creatures that are in contact with the ground"',
  'Stone Singer':
    'Section=skill ' +
    'Note="Audible Bardic Performance has double the normal range or area of effect underground and can affect deaf creatures with Tremorsense/+2 Bardic Performance save DC vs. earth creatures"',
  'Stone-Faced':
    'Section=skill ' +
    'Note="+4 Bluff to lie or conceal feelings or motives, and others have a 25 DC when using Sense Motive to get a hunch about self"',
  'Stunning Assault':
    'Section=combat ' +
    'Note="Can suffer -5 attacks and combat maneuver checks until the start of the next turn to have melee attacks also inflict stunned for 1 rd (save Fortitude DC %{10+baseAttack} negates)"',
  "Summoner's Call":
    'Section=companion ' +
    'Note="Summoned eidolon gains choice of +2 Strength, Dexterity, or Constitution for 10 min"',
  'Sundering Strike':
    'Section=combat ' +
    'Note="Can Sunder a foe\'s weapon with a melee critical hit that exceeds its CMD"',
  'Swap Places':
    'Section=combat ' +
    'Note="Can swap places with an adjacent ally who also has this feat; the ally provokes no AOO"',
  'Swift Aid':
    'Section=combat ' +
    'Note="Can use a swift action for an aid another action that gives the ally +1 Armor Class or +1 on its next attack"',
  'Taunt':
    'Section=skill ' +
    'Note="Can use Bluff to demoralize a foe, suffering no size penalty for being smaller than the target"',
  'Team Up':
    'Section=combat ' +
    'Note="Can use a move action to aid another when self and 2 allies threaten the same foe"',
  'Teleport Tactician':
    'Section=combat ' +
    'Note="Foes teleporting to or from a threatened square provoke AOO"',
  'Tenacious Transmutation':
    'Section=magic ' +
    'Note="Self transmutation spells gain +2 DC to dispel, and their effects continue for 1 rd after a successful dispel"',
  'Thundering Spell':
    'Section=magic ' +
    'Note="Can cast a damaging spell using a spell slot 2 levels higher than normal to have it also inflict deafened for a number of rd equal to the spell level (<b>save</b> negates&mdash;the spell save it it allows one and Fortitude otherwise)"',
  // Touch Of Serenity as above
  'Trick Riding':
    'Section=combat,skill ' +
    'Note=' +
      '"In light or no armor, can use Mounted Combat to negate 2 hits on mount per rd",' +
      '"In light or no armor, gains automatic success on DC 15 or lower Ride checks and suffers no penalty for bareback riding"',
  'Tripping Strike':
    'Section=combat ' +
    // TODO check wording
    'Note="Can Trip a foe with a melee critical hit that exceeds its CMD and can drop weapon to avoid being tripped in turn after a failed Trip attempt"',
  'Under And Over':
    'Section=combat ' +
    'Note="Can make an immediate +2 Trip attempt without provoking AOO after a larger foe fails a grapple attempt"',
  'Underfoot':
    'Section=combat,skill ' +
    'Note=' +
      '"+2 Armor Class vs. AOO from moving through a larger foe\'s threat area",' +
      '"+4 Acrobatics to move past larger foes without provoking AOO"',
  'Vermin Heart':
    'Section=magic,skill ' +
    'Note=' +
      '"Can target vermin with animal spells and abilities",' +
      '"Can use Wild Empathy with vermin"',
  'War Singer':
    'Section=skill ' +
    'Note="Audible Bardic Performance has double the normal range or area of effect in a melee of 12 or more combatants/+2 Bardic Performance save DC vs. orcs"',
  'Well-Prepared':
    'Section=skill ' +
    'Note="Can use a choice of Sleight Of Hand or Survival (DC 10 + GP cost) to produce a required mundane item once per day"'

};
PFAPG.RACES = {
  'Dwarf':
    'Selectables=' +
      '"1:Dwarf Hatred:Racial Trait",' +
        '"1:Ancient Enmity:Racial Trait",' +
      '"1:Greed:Racial Trait",' +
        '"1:Craftsman:Racial Trait",' +
        '"1:Lorekeeper (Dwarf):Racial Trait",' +
      '"1:Defensive Training:Racial Trait",' +
        '"1:Deep Warrior:Racial Trait",' +
      '"1:Hardy:Racial Trait",' +
        '"1:Magic Resistant:Racial Trait",' +
        '"1:Stubborn:Racial Trait",' +
      '"1:Stability:Racial Trait",' +
        '"1:Relentless:Racial Trait",' +
      '"1:Stonecunning:Racial Trait",' +
        '"1:Stonesinger:Racial Trait"',
  'Elf':
    'Selectables=' +
      // Lightbringer, Spirit Of The Waters each replace 2 core traits
      '"1:Weapon Familiarity (Elven Curve Blade):Racial Trait",' +
        '"1:Spirit Of The Waters:Racial Trait",' +
      '"1:Elven Immunities:Racial Trait",' +
        '"1:Dreamspeaker:Racial Trait",' +
        '"1:Lightbringer:Racial Trait",' +
      '"1:Elven Magic:Racial Trait",' +
        '"1:Desert Runner:Racial Trait",' +
        '"1:Eternal Grudge",' +
        '"1:Lightbringer:Racial Trait",' +
        '"1:Silent Hunter:Racial Trait",' +
        '"1:Spirit Of The Waters:Racial Trait",' +
        '"1:Woodcraft:Racial Trait"',
  'Gnome':
    'Selectables=' +
      // Eternal Hope, Gift Of Tongues, Magical Linguist, Master Tinker,
      // Pyromaniac, Warden Of Nature each replace 2 core traits
      '"1:Defensive Training:Racial Trait",' +
        '"1:Eternal Hope:Racial Trait",' +
        '"1:Gift Of Tongues:Racial Trait",' +
        '"1:Master Tinker:Racial Trait",' +
        '"1:Warden Of Nature:Racial Trait",' +
      '"1:Gnome Hatred:Racial Trait",' +
        '"1:Eternal Hope:Racial Trait",' +
        '"1:Gift Of Tongues:Racial Trait",' +
        '"1:Master Tinker:Racial Trait",' +
        '"1:Warden Of Nature:Racial Trait",' +
      '"1:Gnome Magic:Racial Trait",' +
        '"1:Magical Linguist:Racial Trait",' +
        '"1:Pyromaniac:Racial Trait",' +
      '"1:Obsessive:Racial Trait",' +
        '"1:Academician:Racial Trait",' +
      '"1:Resist Illusion:Racial Trait",' +
        '"1:Magical Linguist:Racial Trait",' +
        '"1:Pyromaniac:Racial Trait"',
  'Half-Elf':
    'Selectables=' +
      // Water Child replaces 2 core traits
      '"1:Adaptability:Racial Trait",' +
        '"1:Ancestral Arms:Racial Trait",' +
        '"1:Dual Minded:Racial Trait",' +
        '"1:Integrated:Racial Trait",' +
        '"1:Sociable (Half-Elf):Racial Trait",' +
        '"1:Water Child:Racial Trait",' +
      '"1:Multitalented:Racial Trait",' +
        '"1:Arcane Training:Racial Trait",' +
        '"1:Water Child:Racial Trait"',
  'Half-Orc':
    'Selectables=' +
      // Plagueborn replaces 2 core traits
      '"1:Weapon Familiarity (Orc Double Axe):Racial Trait",' +
        '"1:Chain Fighter:Racial Trait",' +
      '"1:Intimidating:Racial Trait",' +
        '"1:Cavewight:Racial Trait",' +
        '"1:Plagueborn:Racial Trait",' +
        '"1:Rock Climber:Racial Trait",' +
        '"1:Scavenger:Racial Trait",' +
      '"1:Orc Ferocity:Racial Trait",' +
        '"1:Beastmaster:Racial Trait",' +
        '"1:Bestial:Racial Trait",' +
        '"1:Gatecrasher:Racial Trait",' +
        '"1:Plagueborn:Racial Trait",' +
        '"1:Sacred Tattoo:Racial Trait",' +
        '"1:Toothy:Racial Trait"',
  'Halfling':
    'Selectables=' +
      // Craven, Practicality, Wanderlust each replace 2 core traits
      '"1:Fearless:Racial Trait",' +
        '"1:Craven:Racial Trait",' +
        '"1:Practicality:Racial Trait",' +
        '"1:Wanderlust:Racial Trait",' +
      '"1:Halfling Luck:Racial Trait",' +
        '"1:Craven:Racial Trait",' +
        '"1:Underfoot (Halfling):Racial Trait",' +
        '"1:Wanderlust:Racial Trait",' +
      '"1:Keen Senses:Racial Trait",' +
        '"1:Low Blow:Racial Trait",' +
      '"1:Sure-Footed:Racial Trait",' +
        '"1:Outrider:Racial Trait",' +
        '"1:Practicality:Racial Trait",' +
        '"1:Swift As Shadows:Racial Trait",' +
        '"1:Warslinger:Racial Trait"',
  'Human':
    'Selectables=' +
      '"1:Bonus Feat (Human):Racial Trait",' +
        '"1:Eye For Talent:Racial Trait",' +
      '"1:Skilled:Racial Trait",' +
        '"1:Heart Of The Fields:Racial Trait",' +
        '"1:Heart Of The Streets:Racial Trait",' +
        '"1:Heart Of The Wilderness:Racial Trait"'
};
PFAPG.SCHOOLS = {
  'Air':
    'Features="1:Air Supremacy","1:Lightning Flash",8:Cyclone',
  'Earth':
    'Features="1:Earth Supremacy","1:Acid Cloud","8:Earth Glide"',
  'Fire':
    'Features="1:Fire Supremacy","1:Fire Jet","8:Dancing Flame"',
  'Water':
    'Features="1:Water Supremacy","1:Cold Blast",8:Wave',
  'Admixture':
    Pathfinder.SCHOOLS.Evocation
      .replace('Force Missile', 'Versatile Evocation')
      .replace('Elemental Wall', 'Elemental Manipulation'),
  'Banishment':
    Pathfinder.SCHOOLS.Abjuration
      .replace('Protective Ward', 'Unstable Bonds')
      .replace('6:Energy Absorption', '8:Aura Of Banishment'),
  'Controller':
    Pathfinder.SCHOOLS.Enchantment
      .replace('Enchanting Smile', 'Force Of Will')
      .replace('Aura Of Despair', 'Irresistible Demand'),
  'Counterspell':
    Pathfinder.SCHOOLS.Abjuration
      .replace('Protective Ward', 'Disruption')
      .replace('Energy Absorption', 'Counterspell Mastery'),
  'Creation':
    Pathfinder.SCHOOLS.Conjuration
      .replace('Acid Dart (Conjuration)', 'Create Gear')
      .replace('Dimensional Steps', "Creator's Will"),
  'Enhancement':
    Pathfinder.SCHOOLS.Transmutation
      .replace('Telekinetic Fist', 'Augment')
      .replace('Change Shape', 'Perfection Of Self'),
  'Foresight':
    Pathfinder.SCHOOLS.Divination
      .replace("Diviner's Fortune", 'Prescience')
      .replace('Scrying Adept', 'Foretell'),
  'Generation':
    Pathfinder.SCHOOLS.Evocation
      .replace('Intense Spells', 'Lingering Evocations')
      .replace('Force Missile', 'Wind Servant'),
  'Life':
    Pathfinder.SCHOOLS.Necromancy
      .replace('Power Over Undead', 'Healing Grace')
      .replace('Grave Touch (Necromancy)', 'Share Essence'),
  'Manipulator':
    Pathfinder.SCHOOLS.Enchantment
      .replace('Dazing Touch (Enchantment)', 'Beguiling Touch')
      .replace('Aura Of Despair', 'Shape Emotions'),
  'Phantasm':
    Pathfinder.SCHOOLS.Illusion
      .replace('Blinding Ray', 'Terror')
      .replace('Invisibility Field', 'Bedeviling Aura'),
  'Scryer':
    Pathfinder.SCHOOLS.Divination
      .replace("Diviner's Fortune", 'Send Senses'),
  'Shadow':
    Pathfinder.SCHOOLS.Illusion
      .replace('Blinding Ray', 'Binding Darkness')
      .replace('Invisibility Field', 'Shadow Step'),
  'Shapechange':
    Pathfinder.SCHOOLS.Transmutation
      .replace('Telekinetic Fist', 'Battleshaping'),
  'Teleportation':
    Pathfinder.SCHOOLS.Conjuration
      .replace('Acid Dart (Conjuration)', 'Shift'),
  'Undead':
    Pathfinder.SCHOOLS.Necromancy
      .replace('Grave Touch (Necromancy)', 'Bolster')
};
PFAPG.SHIELDS = {
  'Light Steel Quickdraw':'AC=1 Weight=Light Dex=10 Skill=2 Spell=5',
  'Light Wooden Quickdraw':'AC=1 Weight=Light Dex=10 Skill=2 Spell=5'
};
// As noted below, the following two spell lists include Witch spells that are
// restricted to particular patrons and Oracle spells that are restricted to
// the Rage Prophet prestige class. randomizeOneElement takes steps to ensure
// that these spells are not randomly assigned to an unqualified character.
PFAPG.SPELLS = {

  'Absorbing Touch':
    'School=Transmutation ' +
    'Level=Alchemist3 ' +
    'Description=' +
      '"Touch absorbs a nonmagical object weighing up to %{lvl} lb (save Fortitude negates) for %{lvl} days; only 1 object per hand can be absorbed"',
  'Accelerate Poison':
    'School=Transmutation ' +
    'Level=D2,R2,S2,W2 ' +
    'Description=' +
      '"Causes a choice of poison affecting touched to take effect immediately or to inflict damage twice as often for half its normal duration (save Fortitude negates)"',
  'Acid Pit':
    'School="Conjuration (Creation) [Acid]" ' +
    'Level=S4,W4,Summoner4 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a 10\'x10\', %{lvl//2*10<?100}\' deep extradimensional pit containing 5\' of acid that inflicts 2d6 HP per rd and makes objects broken after 3 rd and destroyed after 4 (save Fortitude delays for 1 rd), for %{lvl+1} rd; creatures on top of or adjacent to the pit fall in (save Reflex negates, and creatures in adjacent squares save at +2); crawling out requires a DC 30 Climb check"',
  'Alchemical Allocation':
    'School=Transmutation ' +
    'Level=Alchemist2 ' +
    'Description=' +
      '"Allows self to gain the effects of a potion in the next rd by spitting it back into its vial without consuming it"',
  'Allfood':
    'School=Transmutation ' +
    'Level=R2 ' +
    'Description=' +
      '"Makes %{lvl*5} lb of touched objects edible (save Will negates), providing a day\'s food for %{lvl*5} Medium creatures"',
  'Alter Winds':
    'School="Transmutation [Air]" ' +
    'Level=D1,O1,S1,W1 ' + // Oracle Wind
    'Description=' +
      '"Increases or decreases %{lvl>=16 ? \'severe\' : lvl>=10 ? \'strong\' : lvl>=4 ? \'moderate\' : \'light\'} natural winds 1 step in a 10\' radius around a touched point (save Will negates) for %{lvl} hr"',
  'Amplify Elixir':
    'School=Transmutation ' +
    'Level=Alchemist3 ' +
    'Description=' +
      '"Increases the variable effects of potions and elixirs consumed by self by 50%, and doubles the duration of potions and elixirs that have no variable effects, for %{lvl} rd"',
  'Ant Haul':
    'School=Transmutation ' +
    'Level=Alchemist1,C1,D1,O1,R1,S1,W1,Summoner1 ' +
    'Description=' +
      '"Triples the carrying capacity of a touched creature (save Fortitude negates) for %{lvl*2} hr"',
  'Aqueous Orb':
    'School="Conjuration (Creation) [Water]" ' +
    'Level=D3,S3,W3,Summoner3 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a 10\' diameter sphere of water that can be moved 30\' per rd and rolled over 10\' obstacles for %{lvl} rd; it douses normal fires, acts as <i>Dispel Magic</i> on Large or smaller magical fires, inflicts 2d6 HP nonlethal (save Reflex negates), and engulfs 1 Large, 4 Medium, or 16 Small creatures who fail their saves (save Reflex negates), inflicting an additional 2d6 HP nonlethal each rd and potential drowning"',
  'Arcane Concordance':
    'School=Evocation ' +
    'Level=B3 ' +
    'Description=' +
      '"10\' emanation gives allied casters +1 spell DC and free use of a choice of Enlarge Spell, Extend Spell, Silent Spell, or Still Spell for %{lvl} rd"',
  'Arrow Eruption':
    'School="Conjuration (Creation)" ' +
    'Level=R2,S2,W2 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Cast in the next rd after killing a creature with an arrow, causes duplicates of that arrow to attack %{lvl<?15} foes in a 30\' radius around the corpse"',
  'Aspect Of The Bear':
    'School="Transmutation (Polymorph)" ' +
    'Level=D2,R2 ' +
    'Description=' +
      '"Gives self a +2 enhancement bonus to natural armor, +2 CMB, and the ability to perform Bull Rush, Grapple, and Overrun without provoking AOO, for %{lvl} min"',
  'Aspect Of The Falcon':
    'School="Transmutation (Polymorph)" ' +
    'Level=D1,R1 ' +
    'Description=' +
      '"Gives self +3 Perception, +1 ranged attacks, and a crit of x3@19 with bows and crossbows, for %{lvl} min"',
  'Aspect Of The Stag':
    'School="Transmutation (Polymorph)" ' +
    'Level=D4,R3 ' +
    'Description=' +
      '"Gives self a +2 dodge bonus to Armor Class vs. AOO, +20 Speed, movement at full Speed in undergrowth, and an immediate attack with antlers after a successful foe AOO (+%{baseAttack+(strengthModifier>?dexterityModifier)} attack inflicts 1d%{size==\'Small\'?6:8}%{strengthModifier>0 ?\'+\'+strengthModifier:strengthModifier<0?strengthModifier:\'\'} HP piercing x2@19), for %{lvl} min"',
  'Aspect Of The Wolf':
    'School="Transmutation (Polymorph)" ' +
    'Level=D5,R4 ' +
    'Description=' +
      '"Gives self +4 Strength and Dexterity, the Scent feature, +2 Trip attack, and swift Trip without provoking AOO, for %{lvl} min"',
  'Aura Of Greater Courage':
    'School=Abjuration ' +
    'Level=P2 ' +
    'Description=' +
      '"Gives allies in a 10\' radius immunity to fear (save Will negates) for %{lvl*10} min"',

  'Ball Lightning':
    'School="Evocation [Air,Electricity]" ' +
    'Level=D4,S4,W4 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates %{(lvl+1)//4} 5\' spheres that fly 20\' per rd for %{lvl} rd, stopping for 1 rd to inflict 3d6 HP electricity on creatures they encounter (save Reflex negates; creatures in metal armor have a -4 penalty on the save)"',
  'Banish Seeming':
    'School=Abjuration ' +
    'Level=Inquisitor3,Witch5 ' +
    'Description=' +
      '"Melee touch attack evokes +2 <i>Dispel Magic</i> effects vs. %{lvl//4} illusion%{lvl>7?\'s\':\'\'} or allows a caster level check vs. the target\'s HD to revert magical transformations and prevent new ones for %{lvl} rd"',
  "Bard's Escape":
    'School="Conjuration (Teleportation)" ' +
    'Level=B5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Teleports self and %{lvl//2} willing creatures in a 15\' radius to another location within range"',
  'Beguiling Gift':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B1,Witch1 ' +
    'Description=' +
      '"R5\' Causes an adjacent creature to take and use an offered object (save Will negates) for 1 rd"',
  'Bestow Grace':
    'School=Abjuration ' +
    'Level=P2 ' +
    'Description=' +
      '"Allows a touched good creature to add its charisma bonus to saves for %{lvl} min (save Will negates)"',
  'Blaze Of Glory':
    'School="Conjuration (Healing) [Good,Mind-Affecting]" ' +
    'Level=P4 ' +
    'Description=' +
      '"Creates a 30\' emanation that restores %{lvl//2}d6 hit points to good creatures, inflicts %{lvl//2}d6 HP on evil creatures (save Will half), gives +1 attacks, weapon damage, saves, and skill checks to allies for %{lvl} rd, inflicts -1 of the same on foes for %{lvl} rd, and reduces self to -1 hit points and stable"',
  'Blessing Of Courage and Life':
    'School="Conjuration (Healing)" ' +
    'Level=C2,O2,P2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Gives the living target +2 saves vs. fear and death (save Will negates) for %{lvl} min; it can end the spell early to regain 1d8+%{lvl<?10} hit points"',
  'Blessing Of Fervor':
    'School=Transmutation ' +
    'Level=C4,O4 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Gives %{lvl} targets in a 15\' radius a choice each rd (save Fortitude negates) for %{lvl} rd: +30 Speed; standing as a swift action without provoking AOO; an extra attack as part of a full-attack action; +2 attacks, a +2 dodge bonus to Armor Class, and +2 Reflex saves; free use of Enlarge Spell, Extend Spell, Silent Spell, or Still Spell on a spell of up to 2nd level"',
  'Blessing Of The Salamander':
    'School="Transmutation (Polymorph)" ' +
    'Level=D5,R4 ' +
    'Description=' +
      '"Gives touched fast healing 5, fire resistance 20, and +2 CMD (save Fortitude negates) for %{lvl} rd"',
  'Blood Biography':
    'School=Divination ' +
    'Level=B2,C3,Inquisitor3,O3,S3,W3 ' +
    'Description=' +
      '"Causes the target blood to identify the name, gender, race, and profession of the creature it came from and to reveal when and how it was shed (save Will negates)"',
  'Bloodhound':
    'School=Transmutation ' +
    'Level=Alchemist3,Inquisitor2,R2 ' +
    'Description=' +
      '"Gives self the Scent feature, +8 Perception with smell, +4 Survival to track via scent, -4 saves vs. odor, and the ability to make a DC 20 Perception check to detect poison via scent, for %{lvl} hr"',
  'Bloody Claws':
    'School=Necromancy ' +
    'Level=D4,R3 ' +
    'Description=' +
      '"Enhances natural slashing or piercing attacks by the touched living creature (save Fortitude negates) to inflict bleed damage equal to the lesser of %{lvl//2} HP or the maximum damage possible from the attack itself for %{lvl} min"',
  "Bomber's Eye":
    'School=Transmutation ' +
    'Level=Alchemist1 ' +
    'Description=' +
      '"Gives self +1 attacks and +10\' range with thrown weapons for %{lvl} rd"',
  'Borrow Fortune':
    'School=Evocation ' +
    'Level=Fate3,O3 ' +
    'Description=' +
      '"Gives self the better of two immediate d20 rolls at the cost of taking the worse of two d20 rolls for 2 rd"',
  'Borrow Skill':
    'School=Transmutation ' +
    'Level=B1 ' +
    'Description=' +
      '"Allows self to use a touched creature\'s ranks in a chosen skill (save Will negates) on a the next check within %{lvl} rd that uses that skill"',
  'Bow Spirit':
    'School="Conjuration (Creation)" ' +
    'Level=R4 ' +
    'Description=' +
      '"Conjures a spirit that attacks each rd as directed, using self ammo, bonuses, and feats, for %{lvl} rd"',
  'Brand':
    'School=Transmutation ' +
    'Level=Inquisitor0 ' +
    'Description=' +
      '"Inflicts 1 HP on touched to etch an indelible mark (save Fortitude negates) for %{lvl} days; scraping can remove the brand while inflicting 1d6 HP, but it reappears if the damage is healed"',
  'Greater Brand':
    'School=Transmutation ' +
    'Level=Inquisitor4 ' +
    'Description=' +
      '"Inflicts 1d6 HP on touched to etch a permanent, indelible mark (save Fortitude negates) that glows and inflicts sickened on the target when within 30\' of a visible faith symbol of %{deity}"',
  'Break':
    'School=Transmutation ' +
    'Level=S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Breaks a Medium object target or destroys an already-broken one (save Fortitude negates)"',
  'Brilliant Inspiration':
    'School="Evocation [Language-Dependent]" ' +
    'Level=B6,Leadership6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Gives the living target the better of two attack, ability check, and skill check rolls (save Will negates) for %{lvl} rd or until a natural 20 is rolled"',
  'Bristle':
    'School=Transmutation ' +
    'Level=D1 ' +
    'Description=' +
      '"Each rd for %{lvl} min, allows touched to reduce its natural armor bonus to Armor Class by up to %{lvl//3<?5} for an equal damage bonus on natural attacks (save Fortitude negates)"',
  'Burning Gaze':
    'School="Evocation [Fire]" ' +
    'Level=D2,S2,W2,Witch2 ' +
    'Description=' +
      '"Allows self to use a standard action each rd for %{lvl} rd to inflict 1d6 HP fire on a target within 30\' (save Fortitude negates); targets who fail their saves catch on fire, suffering an additional 1d6 HP fire each rd (save Reflex ends)"',
  'Burst Bonds':
    'School=Evocation ' +
    'Level=Inquisitor1 ' +
    'Description=' +
      '"Inflicts %{lvl<?5}d6 HP, ignoring hardness up to 10, on a touched restraint affecting self (save Fortitude half for magical restraints), or gives self a +%{lvl<?5} CMB or +%{lvl//2<?5} save attempt to break a Grapple (save Fortitude negates)"',

  'Cacophonous Call':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B2 ' +
    'Description=' +
      '"R$%{25+lvl//2*5}\' Inflicts nauseated (save Will negates) for %{lvl} rd"',
  'Mass Cacophonous Call':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Inflicts nauseated on %{lvl} targets in 15\' radius (save Will negates) for %{lvl} rd"',
  'Calcific Touch':
    'School="Transmutation [Earth]" ' +
    'Level=S4,W4 ' +
    'Description=' +
      '"Touch attack inflicts 1d4 Dexterity damage permanently and <i>Slow</i> effects for 1 rd (save Fortitude inflicts Dexterity damage only) once per rd for %{lvl} rd; a target reduced to 0 Dexterity becomes stone"',
  'Call Animal':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=D1,R1 ' +
    'Description=' +
      '"Causes the nearest wild animal of a chosen type (CR %{lvl} maximum) to move toward self for %{lvl} hr"',
  'Campfire Wall':
    'School="Evocation [Fire,Light]" ' +
    'Level=B3,D2,R2,S3,W3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates around a fire of at least campfire size a 20\' opaque sphere of light that inflicts 1d6 HP fire and a glow lasting 1d6 min on those moving into the shielded area for %{lvl*2} hr"',
  'Cast Out':
    'School=Abjuration ' +
    'Level=Inquisitor3 ' +
    'Description=' +
      '"Melee touch attack inflicts 2d8+%{lvl<?15} HP and dispels %{lvl//4} <i>Magic Jar</i> or compulsion effects, starting with the highest-level spells (save Will inflicts half HP and dispels 1 effect)"',
  'Castigate':
    'School="Enchantment (Compulsion) [Fear,Language-Dependent,Mind-Affecting]" ' +
    'Level=Inquisitor2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes the living target to cower with fear for %{lvl} rd (save Will each rd ends after inflicting shaken for 1 rd%{deity != \'None\' ? \'; worshipers of \' + deity + \' have a -2 penalty on the saves\' : \'\'})"',
  'Mass Castigate':
    'School="Enchantment (Compulsion) [Fear,Language-Dependent,Mind-Affecting]" ' +
    'Level=Inquisitor5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Causes %{lvl} targets in a 15\' radius to cower with fear for %{lvl} rd (save Will each rd ends after inflicting shaken for 1 rd%{deity != \'None\' ? \'; worshipers of \' + deity + \' have a -2 penalty on the saves\' : \'\'})"',
  'Challenge Evil':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=P1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Gives self +2 melee attacks vs. the evil target and forces it to attack self or suffer sickened (save Will negates), for %{lvl} min"',
  'Chameleon Stride':
    'School="Illusion (Glamer)" ' +
    'Level=R2 ' +
    'Description=' +
      '"Gives self +4 Stealth and concealment from foes more than 5\' away for %{lvl} min"',
  'Clashing Rocks':
    'School="Conjuration (Creation) [Earth]" ' +
    'Level=D9,O9,S9,W9 ' + // Oracle Stone
    'Description=' +
      '"R%{400+lvl*40}\' Creates two Colossal rocks that slam together in a ranged touch attack that inflicts 20d6 HP bludgeoning, knocked prone, and buried in rubble (save Reflex negates buried); a missed target and other creatures in the path of the rocks suffer 10d6 HP bludgeoning and knocked prone (save Reflex inflicts half HP only)"',
  'Cleanse':
    'School=Evocation ' +
    'Level=C5,Divine5,Inquisitor6,O5 ' +
    'Description=' +
      '"Self regains 4d8+%{lvl<?25} hit points, recovers from ability damage, blinded, confused, dazzled, deafened, diseased, exhausted, fatigued, nauseated, poisoned, and sickened, and breaks one enchantment"',
  'Cloak Of Dreams':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B5,Nightmare6,S6,W6,Witch6 ' +
    'Description=' +
      '"5\' emanation puts living creatures to sleep for 1 min (save Will negates; creatures with Scent have a -4 penalty on their saves) for %{lvl} rd"',
  'Cloak Of Shade':
    'School=Abjuration ' +
    'Level=D1,R1 ' +
    'Description=' +
      '"Allows %{lvl} touched to treat heat from sunlight as 1 level less severe and to reduce penalties from sunlight by 1 (save Will negates) for %{lvl} hr"',
  'Cloak Of Winds':
    'School="Abjuration [Air]" ' +
    'Level=D3,O3,R3,S3,W3 ' + // Oracle Wind
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates winds that protect the living target (save Fortitude negates) for %{lvl} min: foes suffer -4 ranged attacks, and Tiny foes cannot touch the target, are pushed away %{lvl*5}\', and suffer 3d6 HP nonlethal, plus 1d6 HP if they strike a solid object (save Fortitude negates)"',
  'Confess':
    'School="Enchantment (Compulsion) [Language-Dependent,Mind-Affecting]" ' +
    'Level=Inquisitor2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Compels the target to truthfully answer one question from self or suffer %{lvl//2<?5}d6 HP and sickened for 2d4 rd (save Will half HP only)"',
  'Contagious Flame':
    'School="Evocation [Fire]" ' +
    'Level=S6,W6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Ranged touch attacks with %{(lvl+1)//4>?3} rays in a 15\' radius each inflict 4d6 HP fire; a successful attack allows the ray to attack another creature within %{25+lvl//2*5}\' in the next rd, for 3 rd"',
  'Coordinated Effort':
    'School=Divination ' +
    'Level=B3,Inquisitor3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Allows %{lvl>5?lvl//3+\\" allies in a 15\' radius\\":\'an ally\'} to use a chosen self Teamwork feat for %{lvl} min"',
  'Corruption Resistance':
    'School=Abjuration ' + // One of [Chaotic,Evil,Good,Lawful]
    'Level=Antipaladin2,Inquisitor2,P2 ' +
    'Description=' +
      '"Gives touched DR %{lvl>=11?15:lvl>=7?10:5}/- vs. magical damage based on a chosen alignment component (save Fortitude negates) for %{lvl*10} min"',
  "Coward's Lament":
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=Inquisitor4 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Compels the living target to attack self or suffer a cumulative -1 Armor Class, attacks, and saves each rd (save Will negates for 1 rd), up to a -5 maximum, for %{lvl} rd; attacking self resets the penalty to 0"',
  "Crafter's Curse":
    'School=Transmutation ' +
    'Level=S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Inflicts -5 on all Craft checks (save Will negates) for %{lvl} days"',
  "Crafter's Fortune":
    'School=Transmutation ' +
    'Level=Alchemist1,S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Gives the target +5 on its next Craft check within %{lvl} days (save Will negates)"',
  'Create Pit':
    'School="Conjuration (Creation)" ' +
    'Level=Caves2,S2,W2,Summoner2 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a 10\'x10\', %{lvl//2*10<?30}\' deep extradimensional pit for %{lvl+1} rd; creatures on top of or adjacent to the pit fall in (save Reflex negates; adjacent creatures save at +2); crawling out requires a DC 25 Climb check"',
  'Create Treasure Map':
    'School=Divination ' +
    'Level=B2,D3,R2,S2,W2 ' +
    'Description=' +
      '"Uses a piece cut from a corpse dead up to 24 hr to create a map to %{lvl//3} treasure%{lvl>5?\'s\':\'\'} that it knew about"',
  'Cup Of Dust':
    'School=Transmutation ' +
    'Level=D3,Witch3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Inflicts unquenchable thirst that leads to dehydration (save Fortitude negates) for %{lvl} dy"',

  'Dancing Lantern':
    'School="Transmutation [Fire,Light]" ' +
    'Level=B1,C1,O1,R1,S1,W1,Witch1 ' +
    'Description=' +
      '"Causes the touched lantern to light magically and follow 5\' behind self for %{lvl} hr"',
  'Deadly Finale':
    'School="Evocation [Sonic]" ' +
    'Level=B6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Allows ending a Bardic Performance to inflict 2d8 HP sonic, plus 3d6 HP bleed for 1d6 rd, on %{lvl//3} target%{lvl>5?\'s\':\'\'} in a 15\' radius (save Fortitude sonic only)"',
  'Deafening Song Bolt':
    'School="Evocation [Sonic]" ' +
    'Level=B5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Makes 3 ranged touch attacks in a 15\' radius; each inflicts 3d10 HP sonic and deafened for 1d6 rd"',
  'Defile Armor':
    'School="Abjuration [Evil]" ' +
    'Level=Inquisitor4,Antipaladin3 ' +
    'Description=' +
      '"Gives touched armor a +%{lvl//4<?20} enhancement bonus, and gives DR 5/good while using Judgment or Smite features, (save Will negates) for %{lvl} min"',
  'Deflection':
    'School="Abjuration [Force]" ' +
    'Level=Defense7,S7,W7 ' +
    'Description=' +
      '"Causes missed attacks on self to force the attacker to make an immediate attack on itself for %{lvl} rd"',
  'Delayed Consumption':
    'School=Transmutation ' +
    'Level=Alchemist5 ' +
    'Description=' +
      '"Delays for up to %{lvl} days the effects of an extract of up to level 4 consumed by self; only one use of <i>Delayed Consumption</i> can be active at a time"',
  'Denounce':
    'School="Enchantment (Compulsion) [Language-Dependent,Mind-Affecting]" ' +
    'Level=B4,Inquisitor4 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Shifts the attitudes of creatures in a 30\' radius toward the target 2 levels worse (save Will negates) for %{lvl} hr; the target suffers -10 Diplomacy checks to improve the attitudes of those affected"',
  'Detect Aberration':
    'School=Divination ' +
    'Level=D1,R1 ' +
    'Description=' +
      '"%{400+lvl*40}\' cone reveals the presence and condition of a chosen kind of aberration for concentration up to %{lvl*10} min; can change the chosen kind each rd"',
  'Detonate':
    'School=Evocation ' + // One of [Acid,Cold,Electricity,Fire]
    'Level=Alchemist4,S4,W4 ' +
    'Description=' +
      '"On the rd after casting, inflicts %{lvl<?10}d8 HP of a chosen energy type on creatures within 15\' and half as much on those within 30\' (save Reflex half); also inflicts half damage on self with no save"',
  'Devolution':
    'School=Transmutation ' +
    'Level=S3,W3,Summoner3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Target eidolon loses %{lvl//5+1} evolution%{lvl>4?\'s\':\'\'} (save Will negates) for %{lvl} rd"',
  'Discordant Blast':
    'School="Evocation [Sonic]" ' +
    'Level=B4 ' +
    'Description=' +
      '"10\' radius or 30\' cone inflicts 3d6 HP sonic and a +%{lvl+charismaModifier} Bull Rush"',
  'Divine Transfer':
    'School=Necromancy ' +
    'Level=P3 ' +
    'Description=' +
      '"Restores to the living touched creature up to %{constitution} hit points, transferred from self, and gives it DR %{charismaModifier}/evil for %{lvl} rd (save Fortitude negates)"',
  'Divine Vessel':
    'School=Transmutation ' + // One of [Chaotic,Evil,Good,Lawful]
    'Level=O8 ' +
    'Description=' +
      '"Transforms self into a choice of an anarchic, axiomatic, celestial, or fiendish creature, increasing size by a category and giving +6 Strength, +6 Constitution, a +3 natural armor bonus to Armor Class, 60\' Darkvision, SR %{12+lvl}, and creature-specific characteristics, for %{lvl} rd"',
  'Draconic Reservoir':
    'School=Evocation ' + // One of [Acid,Cold,Electricity,Fire]
    'Level=Alchemist3,S3,W3 ' +
    'Description=' +
      '"Allows the touched creature to absorb and release as +1d6 HP damage bonuses %{lvl*6} HP of a choice of acid, cold, electricity, or fire within %{lvl*10} min (save Fortitude negates)"',
  "Dragon's Breath":
    'School=Evocation ' + // One of [Acid,Cold,Electricity,Fire]
    'Level=Alchemist4,S4,W4 ' +
    'Description=' +
      '"Inflicts %{lvl<?12}d6 HP acid, cold, electricity, or fire in a 30\' cone or a 60\' line (save Reflex half); the type of dragon scale used to cast the spell determines the energy type and area of effect"',
  'Dust Of Twilight':
    'School="Conjuration [Darkness]" ' +
    'Level=B2,S2,W2 ' +
    'Description=' +
      '"R%{100+lvl*10}\' 5\' radius inflicts fatigue (save Fortitude negates) and extinguishes mundane light and light spells up to level 2"',

  'Eagle Eye':
    'School=Divination ' +
    'Level=D2,R2 ' +
    'Description=' +
      '"Allows self to view from a point up to %{400+lvl*40}\' overhead for %{lvl} min"',
  'Elemental Aura':
    'School=Evocation ' + // One of [Acid,Cold,Electricity,Fire]
    'Level=Alchemist3,S3,W3 ' +
    'Description=' +
      '"Inflicts 2d6 HP of a choice of acid, cold, electricity, or fire plus energy-specific effects on adjacent creatures (save Reflex half HP only) for %{lvl} rd; acid also inflicts sickened and 1 HP acid each rd for %{lvl//3} rd, cold also inflicts fatigued, electricity also inflicts staggered for 1 rd, and fire sets creatures on fire"',
  'Elemental Speech':
    'School=Divination ' + // One of [Acid,Cold,Electricity,Fire]
    'Level=B3,C3,D2,O3,S2,W2 ' +
    'Description=' +
      '"Allows self to converse in a choice of Auran with air or flying creatures, Terran with earth or burrowing creatures, Ignan with fire creatures, or Aquan with water or swimming creatures, for %{lvl} min"',
  'Elemental Touch':
    'School=Evocation ' + // One of [Acid,Cold,Electricity,Fire]
    'Level=Alchemist2,S2,W2 ' +
    'Description=' +
      '"Causes self touch and unarmed attacks to inflict +1d6 HP of a choice of acid, cold, electricity, or fire, plus energy-specific effects, for %{lvl} rd: acid also inflicts sickened (save Fortitude negates) and 1 HP acid per rd for %{lvl//3} rd, cold also inflicts fatigued (save Fortitude negates), electricity also inflicts staggered for 1 rd (save Fortitude negates), and fire sets creatures on fire"',
  'Elude Time':
    'School=Transmutation ' +
    'Level=Alchemist5 ' +
    'Description=' +
      '"Places self into suspended animation, giving immunity to damage, for up to %{lvl} min"',
  'Enemy Hammer':
    'School=Transmutation ' +
    'Level=S6,W6 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Allows using the target each rd for a R30\' +%{lvl+(intelligenceModifier>?charismaModifier)} throw attack that injures both the target of the spell and the target of the throw (save Fortitude negates for 1 rd, and full-round resistance gives +4 on the save) for %{lvl} rd; Tiny, Small, Medium, Large, and Huge targets inflict 1d8 HP, 1d10 HP, 2d6 HP, 2d8 HP, and 2d10 HP, respectively"',
  'Enter Image':
    'School=Transmutation ' +
    'Level=B2,C3,O3,S3,W3 ' +
    'Description=' +
      '"Allows self to inhabit and interact from images of self within %{lvl*50}\', giving them limited animation, for concentration"',
  'Euphoric Tranquility':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B6,C8,D8,Love8,O8,S8,W8 ' +
    'Description=' +
      '"Touched creature becomes helpful, treats all as friends (save Will after being attacked negates for 1 rd), and suffers half Speed for %{lvl} rd"',
  'Evolution Surge':
    'School=Transmutation ' +
    'Level=Summoner3 ' +
    'Description=' +
      '"Gives the touched eidolon an evolution costing up to 4 points (save Will negates) for %{lvl} min"',
  'Greater Evolution Surge':
    'School=Transmutation ' +
    'Level=Summoner4 ' +
    'Description=' +
      '"Gives the touched eidolon 1 or 2 evolutions costing up to 6 points total (save Will negates) for %{lvl} min"',
  'Lesser Evolution Surge':
    'School=Transmutation ' +
    'Level=Summoner2 ' +
    'Description=' +
      '"Gives the touched eidolon an evolution costing up to 2 points (save Will negates) for %{lvl} min"',
  'Expeditious Excavation':
    'School="Transmutation [Earth]" ' +
    'Level=D1,S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Moves a 5\' cube of dirt; creatures on top fall into the resulting pit (save Reflex negates)"',
  'Expend':
    'School=Abjuration ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"R%{100+lvl*10}\' 20\' radius successively drains creatures\' limited-use magical abilities, starting with those with the most daily uses (save Will ends)"',

  'Feast Of Ashes':
    'School=Transmutation ' +
    'Level=D2,Witch2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Inflicts insatiable hunger that leads to starvation (save Fortitude negates), and eating causes 1 rd nausea (save Fortitude DC 12 negates), for %{lvl*2} dy"',
  'Feather Step':
    'School=Transmutation ' +
    'Level=B1,D1,R1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Allows the target to move normally in difficult terrain (save Fortitude negates) for %{lvl*10} min"',
  'Mass Feather Step':
    'School=Transmutation ' +
    'Level=B3,D3,R3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Allows %{lvl} targets in a 15\' radius to move normally in difficult terrain (save Fortitude negates) for %{lvl*10} min"',
  'Fester':
    'School=Necromancy ' +
    'Level=Inquisitor3,Witch2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Inflicts on the living target SR %{lvl+12} to spells that grant healing or temporary hit points and half healing from effects such as fast healing and regeneration for %{lvl} rd (save Fortitude effects last 1 rd)"',
  'Mass Fester':
    'School=Necromancy ' +
    'Level=Inquisitor6,Witch6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Inflicts on %{lvl} targets in a 15\' radius SR %{lvl+12} to spells that grant healing or temporary hit points and half healing from effects such as fast healing and regeneration for %{lvl} rd (save Fortitude effects last 1 rd)"',
  'Fiery Body':
    'School="Transmutation [Fire]" ' +
    'Level=Ash9,O9,S9,W9 ' + // Oracle Flame
    'Description=' +
      '"Gives self immunity to fire, blindness, critical hits, ability damage, deafness, disease, drowning, poison, stunning, and physiology spells, half damage from acid or electricity, +6 Dexterity, a 40\' fly Speed with perfect maneuverability, brightness that dazzles viewers, +1 fire spell DC, unarmed attacks that inflict +3d6 HP fire, the ability to regain instead of lose hit points from fire damage (1 point regained per 3 points damage), vulnerability that inflicts 50% additional damage from cold, and effects when immersed in water that inflict 2d6 HP each rd on self while giving concealment, for %{lvl} min"',
  'Fire Breath':
    'School="Evocation [Fire]" ' +
    'Level=Alchemist2,S2,W2 ' +
    'Description=' +
      '"3 uses of a 15\' breath cone within %{lvl} rd inflict 4d6 HP fire on the first use, 2d6 HP fire on the second, and 1d6 HP fire on the third (save Reflex half)"',
  'Fire Of Entanglement':
    'School=Evocation ' +
    'Level=P2 ' +
    'Description=' +
      '"Next Smite Evil attack within %{lvl} rd inflicts entanglement for the remaining duration (save Reflex inflicts entanglement for 1 rd)"',
  'Fire Of Judgment':
    'School=Evocation ' +
    'Level=P3 ' +
    'Description=' +
      '"Next Smite Evil attack within %{lvl} rd inflicts 1d6 HP positive (or 1d10 HP on an outsider, dragon, or undead), bypassing DR, on the start of the target\'s turn each rd and when it attacks anyone but self for the remaining duration (save Will effects last for 1 rd)"',
  'Fire Of Vengeance':
    'School="Evocation [Fire]" ' +
    'Level=P4 ' +
    'Description=' +
      '"Next Smite Evil attack causes the target to suffer 3d8 HP fire the first time it attacks anyone but self"',
  'Fire Snake':
    'School="Evocation [Fire]" ' +
    'Level=D5,S5,W5 ' +
    'Description=' +
      '"%{lvl} contiguous 5\' squares within 60\', at least one of which must be adjacent to self, inflict %{lvl<?15}d6 HP fire (save Reflex half)"',
  'Firebrand':
    'School="Transmutation [Fire]" ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes %{lvl//4} targets in 15\' radius to emit torchlight, gain immunity to self fire spells, and inflict +1d6 HP fire with weapons (save Will negates) for %{lvl} rd; each target can make a R30\' ranged touch attack that inflicts 6d6 HP fire and ends the spell for that target"',
  'Firefall':
    'School="Transmutation [Fire]" ' +
    'Level=S4,W4 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Causes the target fire source to erupt, inflicting 5d6 HP fire and caught on fire to creatures within 60\' (save Reflex half HP only) and blinded for 1d4+1 rd to creatures within 120\' (save Will negates); inflicts %{lvl} HP on a targeted fire creature or extinguishes a 20\'x20\' area of a targeted nonmagical fire"',
  'Flames Of The Faithful':
    'School="Transmutation [Fire]" ' +
    'Level=Inquisitor2 ' +
    'Description=' +
      '"Gives the held weapon either the <i>flaming</i> property (inflicts +1d6 HP fire) or, if cast while using Judgment, the <i>flaming burst</i> property (inflicts +1d6 HP fire, and critical hits inflict +1d10, +2d10, or +3d10 HP fire, depending on the weapon\'s damage multiplier), (save Fortitude negates) for %{lvl} rd; releasing the weapon ends the spell"',
  'Flare Burst':
    'School="Evocation [Light]" ' +
    'Level=B1,D1,S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' 10\' radius inflicts dazzled (save Fortitude negates) for 1 min"',
  'Fluid Form':
    'School="Transmutation [Water]" ' +
    'Level=Alchemist4,O6,S6,W6 ' + // Oracle Waves
    'Description=' +
      '"Gives self DR 10/slashing, +10\' reach, a 60\' swim Speed, water breathing, the ability to squeeze through cracks, and the water subtype, for %{lvl} min"',
  'Mass Fly':
    'School=Transmutation ' +
    'Level=Feather6,S7,W7 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Gives %{lvl} targets in a 15\' radius a 60\' fly speed (save Will negates) for %{lvl*10} min, after which they float downward 60\' per rd for 1d6 rd"',
  'Foe To Friend':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Negates the living target\'s attack or redirects it to another creature, and causes the target to count as an ally for flanking purposes for 1 rd (save Will negates)"',
  'Follow Aura':
    'School=Divination ' + // One of [Chaotic,Evil,Good,Lawful]
    'Level=Inquisitor2 ' +
    'Description=' +
      '"Allows self to track the %{lvl>=10 ? \'moderate or \' : \'\'}strong traces of a chosen alignment component for %{lvl*10} min"',
  "Fool's Forbiddance":
    'School="Abjuration [Mind-Affecting]" ' +
    'Level=B6 ' +
    'Description=' +
      '"10\' emanation inflicts confusion on foes (save Will inflicts staggered), lasting for 1 rd after exiting, for concentration"',
  'Forced Repentance':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=Inquisitor4,P4 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes the evil target (but not one of the evil subtype) to fall prone and make a confession (save Will negates) for %{lvl} rd"',
  'Frozen Note':
    'School="Enchantment (Compulsion) [Mind-Affecting,Sonic]" ' +
    'Level=B5 ' +
    'Description=' +
      '"30\' emanation captivates creatures with up to %{lvl+3} HD (save Will DC %{spellDifficultyClass.B+5} each rd for creatures with at least %{lvl-3} HD delays for 1 rd; sound barriers such as ear plugs give +2 per barrier on the saves) for concentration up to %{lvl} rd"',

  'Gallant Inspiration':
    'School=Divination ' +
    'Level=B2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Allows the living target to add 2d4 to a failed attack or skill roll (save Will negates)"',
  'Getaway':
    'School="Conjuration (Teleportation)" ' +
    'Level=B6,S6,W6 ' +
    'Description=' +
      '"R30\' Allows self, along with %{lvl//2} willing creatures within 30\', to return to the casting location as a swift action at any time within %{lvl} hr; targets that are more than 30\' away at the time of return remain behind"',
  'Geyser':
    'School="Conjuration (Creation) [Fire,Water]" ' +
    'Level=D4,O5,S5,W5,Witch5 ' + // Oracle Waves, Witch Water
    'Description=' +
      '"R%{400+lvl*40}\' 5\' sq inflicts 3d6 HP fire and up to %{lvl//2}d6 falling (save Reflex half fire only), and the surrounding %{lvl*2.5//1}\' radius inflicts 1d6 HP fire, for concentration + 1 rd"',
  'Ghostbane Dirge':
    'School=Transmutation ' +
    'Level=B2,C2,Inquisitor2,O2,P1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes the incorporeal target to suffer half damage from nonmagical attacks and full damage from magic and magic weapons (save Will negates) for %{lvl} rd"',
  'Mass Ghostbane Dirge':
    'School=Transmutation ' +
    'Level=B4,C5,Inquisitor5,O5,P3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes %{lvl} incorporeal targets in a 15\' radius to suffer half damage from nonmagical attacks and full damage from magic and magic weapons (save Will negates) for %{lvl} rd"',
  'Glide':
    'School=Transmutation ' +
    'Level=D2,R1,S2,W2,Summoner2,Witch2 ' +
    'Description=' +
      '"Slows self fall to 60\' per rd, while allowing horizontal movement of 300\' per rd, for %{lvl} min"',
  'Grace':
    'School=Abjuration ' +
    'Level=C2,O2,P1 ' +
    'Description=' +
      '"Allows self to move without provoking AOO until the end of the turn"',
  'Gravity Bow':
    'School=Transmutation ' +
    'Level=R1,S1,W1 ' +
    'Description=' +
      '"Causes self arrows and bolts to inflict damage as if the bow were 1 size larger for %{lvl} min"',
  'Grove Of Respite':
    'School="Conjuration (Creation)" ' +
    'Level=D4,O4,R4 ' + // Oracle Nature
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates a 20\' radius grove that reports intruders and provides water and fruit that feeds 8 and restores 1 hit point for %{lvl*2} hr"',
  'Guiding Star':
    'School=Divination ' +
    'Level=C3,O3,R2,Witch3 ' +
    'Description=' +
      '"Reveals the direction and distance to the casting location for %{lvl} days"',

  "Hero's Defiance":
    'School="Conjuration (Healing)" ' +
    'Level=P1 ' +
    'Description=' +
      '"Allows expending a Lay on Hands use on self when reduced to 0 or negative hit points, restoring +1d6 hit points"',
  'Heroic Finale':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B4 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Allows ending a Bardic Performance to allow a target to make an immediate move or standard action (save Will negates)"',
  'Hidden Speech':
    'School="Transmutation [Language-Dependent]" ' +
    'Level=B2,Inquisitor3,Witch2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Gives self and %{lvl} targets in a 15\' radius +10 Bluff to exchange secret messages (save Will negates), and inflicts -5 on foes\' Sense Motive to decipher them, for %{lvl*10} min"',
  'Hide Campsite':
    'School="Illusion (Glamer)" ' +
    'Level=D3,R2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' 20\' cube conceals camping activity (save Will upon interaction negates) for %{lvl*2} hr"',
  'Holy Whisper':
    'School="Evocation [Good]" ' +
    'Level=P3 ' +
    'Description=' +
      '"30\' cone sickens evil creatures for %{lvl} rd and inflicts 2d8 HP on evil outsiders, dragons, and undead (save Fortitude negates); good creatures gain +2 attack and damage for 1 rd"',
  'Honeyed Tongue':
    'School=Transmutation ' +
    'Level=B2,Inquisitor2,P1 ' +
    'Description=' +
      '"Gives self the better of two Diplomacy rolls to change attitude for %{lvl*10} min or +5 on the next Diplomacy roll to gather information"',
  'Hungry Pit':
    'School="Conjuration (Creation)" ' +
    'Level=Caves6,S5,W5,Summoner5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a 10\'x10\' %{lvl//2*10<?100}\' deep extradimensional pit for %{lvl+1} rd; creatures on top of or adjacent to the pit fall in (save Reflex negates; adjacent creatures save at +2); crawling out requires a DC 35 Climb check, and creatures inside suffer 4d6 HP bludgeoning each rd (save Reflex half)"',
  "Hunter's Eye":
    'School=Divination ' +
    'Level=Inquisitor3,R2 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Allows self to perceive the target when it\'s invisible or concealed by anything other than darkness, and gives +20 Perception to locate it, for %{lvl} min"',
  "Hunter's Howl":
    'School="Necromancy [Fear,Mind-Affecting]" ' +
    'Level=R1 ' +
    'Description=' +
      '"Inflicts shaken on favored enemies within 20\', and gives self +2 attack, damage, Bluff, Knowledge, Perception, Sense Motive, and Survival vs. other targets in the same area, (save Will negates) for %{lvl} rd"',
  'Hydraulic Push':
    'School="Evocation [Water]" ' +
    'Level=D1,S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates a blast of water that performs a +%{lvl+(intelligenceModifier>?wisdomModifier>?charismaModifier)} Bull Rush on the target and extinguishes normal fires up to 5\'x5\'"',
  'Hydraulic Torrent':
    'School="Evocation [Water]" ' +
    'Level=D3,S3,W3 ' +
    'Description=' +
      '"Creates a 60\' line of water that performs a +%{lvl+(intelligenceModifier>?wisdomModifier>?charismaModifier)} Bull Rush on creatures, extinguishes normal fires, and makes a +%{lvl+(intelligenceModifier>?wisdomModifier>?charismaModifier)} check to break immovable objects"',

  'Ill Omen':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=Witch1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes the target to use the worse of two rolls on the next %{lvl>4?lvl//5+1+\' d20 rolls\':\'d20 roll\'} within %{lvl} rd; an aware target can spend a move action to negate the effect on a roll"',
  'Innocence':
    'School=Transmutation ' +
    'Level=B1 ' +
    'Description=' +
      '"Gives self +10 Bluff to convince others of own innocence for %{lvl} min"',
  'Instant Armor':
    'School="Conjuration (Creation) [Force]" ' +
    'Level=C2,O2,P2 ' +
    'Description=' +
      '"Gives self force armor equivalent to %{lvl>=12?\'full plate\':lvl>=9?\'half-plate\':lvl>=6?\'banded mail\':\'chainmail\'} or magical lesser armor for %{lvl} min"',
  'Instant Enemy':
    'School=Enchantment ' +
    'Level=R3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Gives self favored enemy benefits vs. the target for %{lvl} min"',
  'Invigorate':
    'School="Illusion (Figment)" ' +
    'Level=B1 ' +
    'Description=' +
      '"Allows touched to ignore fatigue and exhaustion effects for %{lvl*10} min but suffer 1d6 HP nonlethal afterward (save Will negates)"',
  'Mass Invigorate':
    'School="Illusion (Figment)" ' +
    'Level=B3 ' +
    'Description=' +
      '"Allows %{lvl} touched to ignore fatigue and exhaustion effects for %{lvl*10} min but suffer 1d6 HP nonlethal afterward (save Will negates)"',

  "Jester's Jaunt":
    'School="Conjuration (Teleportation)" ' +
    'Level=B3 ' +
    'Description=' +
      '"Teleports the touched living creature up to 30\' to a safe location (save Will negates)"',

  'Keen Senses':
    'School=Transmutation ' +
    'Level=Alchemist1,D1,R1 ' +
    'Description=' +
      '"Touched gains +2 Perception and Low-Light Vision, or double the range of existing Low-Light Vision, (save Will negates) for %{lvl} min"',
  "King's Castle":
    'School="Conjuration (Teleportation)" ' +
    'Level=P4 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Swaps the locations of self and an ally (save Will negates)"',
  "Knight's Calling":
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=P1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Forces the target to move in order to attack self (save Will negates) for 1 rd, allowing self to make an AOO if the move ends in an adjacent square"',

  'Lead Blades':
    'School=Transmutation ' +
    'Level=R1 ' +
    'Description=' +
      '"Causes self melee weapons to inflict damage as if they were 1 size larger for %{lvl} min"',
  'Life Bubble':
    'School=Abjuration ' +
    'Level=C5,D4,O5,R3,S5,W5 ' +
    'Description=' +
      '"Allows %{lvl} touched to breathe freely, remain comfortable between -40F and 150F, and ignore pressure effects (save Will negates), dividing %{lvl*2} hr of the effects among them"',
  'Light Lance':
    'School="Evocation [Good,Light]" ' +
    'Level=P2 ' +
    'Description=' +
      '"Creates a glowing, good-aligned +1 lance that inflicts +2d6 HP vs. evil foes for %{lvl+1} rd; raising it gives bright light in a 90\' radius, and doing so for more than 1 rd emits a beam visible for 2 miles per rd; releasing it ends the spell"',
  'Lily Pad Stride':
    'School=Transmutation ' +
    'Level=D3 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Allows self to walk across water, and others of %{size} size or smaller to follow at half Speed with successful DC 10 Acrobatics checks each rd (moving at full Speed inflicts -5 on the checks), for %{lvl*10} min"',
  'Lockjaw':
    'School=Transmutation ' +
    'Level=D2,R2 ' +
    'Description=' +
      '"Gives touched the ability to make a +4 grapple attempt without provoking an AOO after a successful attack with a chosen natural weapon (save Fortitude negates) for %{lvl} rd"',

  'Marks Of Forbiddance':
    'School="Abjuration [Mind-Affecting]" ' +
    'Level=P3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Prevents an ally target and a foe target from attacking each other directly (save Will negates for 1 rd) for %{lvl} rd"',
  'Mask Dweomer':
    'School="Illusion (Glamer)" ' +
    'Level=Witch1 ' +
    'Description=' +
      '"Hides a chosen spell aura on touched from <i>Detect Magic</i> and similar detection spells (save Will for more powerful detection spells negates, and <i>Mask Dweomer</i> is ineffective vs. <i>Analyze Dweomer</i>) for %{lvl} days"',
  'Memory Lapse':
    'School="Enchantment [Mind-Affecting]" ' +
    'Level=B1,Memory2,S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes the living target to forget events since the start of its prior turn (save Will negates)"',
  'Moonstruck':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=D4,Insanity4,Rage6,S4,W4,Witch4 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Target suffers dazed for 1 rd while growing claws and fangs, then gains a bite attack, two claw attacks, and <i>Confusion</i> (randomly: 25% act normally; 25% babble; 25% inflict 1d8 + strength modifier to self; 25% attack the nearest creature) and <i>Rage</i> (+2 Strength; +2 Constitution; +1 Will; -2 Armor Class) effects for %{lvl-2} rd, then suffers dazed for 1 rd while its hands and teeth return to normal (save Will negates)"',

  'Nap Stack':
    'School=Necromancy ' +
    'Level=C3,O3 ' +
    'Description=' +
      '"For 8 hr, a 30\' emanation gives the benefits of 8 hr sleep for each 2 hr of uninterrupted sleep (save Will negates); a creature can benefit from <i>Nap Stack</i> no more than once per week"',
  'Natural Rhythm':
    'School=Transmutation ' +
    'Level=D2 ' +
    'Description=' +
      '"Gives touched a +1 cumulative damage bonus vs. each foe each time it hits that foe with a natural attack (+5 maximum, and a miss resets the bonus vs. all foes to 0) (save Will negates) for %{lvl} rd"',
  "Nature's Exile":
    'School=Transmutation ' +
    'Level=D3,Witch3 ' +
    'Description=' +
      '"Inflicts on touched permanent hostility from natural animals and -10 Survival (save Will negates); any animal companion instead suffers -2 attacks, skill checks, and saves"',
  'Negate Aroma':
    'School=Transmutation ' +
    'Level=Alchemist1,D1,R1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Removes all odors from the target (save Fortitude negates) and prevents it from being tracked via scent for %{lvl} hr"',

  'Oath Of Peace':
    'School=Abjuration ' +
    'Level=P4 ' +
    'Description=' +
      '"Gives self a +5 sacred bonus to Armor Class and saves and DR 10/evil for %{lvl} rd; making an attack ends the spell"',
  "Oracle's Burden":
    'School=Necromancy ' +
    'Level=O2 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Target suffers the negative effects of Oracle\'s Curse (save Will negates) for %{lvl} min"',

  'Pain Strike':
    'School="Evocation [Evil]" ' +
    'Level=S3,W3,Witch3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Inflicts on the living target sickened and 1d6 HP nonlethal each rd, and gives self +4 Intimidate vs. the target, (save Fortitude negates) for %{lvl<?10} rd"',
  'Mass Pain Strike':
    'School="Evocation [Evil]" ' +
    'Level=S5,W5,Witch5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Inflicts sickened and 1d6 nonlethal each rd on %{lvl} living targets in a 15\' radius, and gives self +4 Intimidate vs. them, (save Fortitude negates) for %{lvl<?10} rd"',
  "Paladin's Sacrifice":
    'School=Abjuration ' +
    'Level=P2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Cast immediately upon the target suffering damage or negative effects, transfers the damage or effects to self (save Fortitude negates)"',
  'Perceive Cues':
    'School=Transmutation ' +
    'Level=Alchemist2,Inquisitor2,R2,Witch2 ' +
    'Description=' +
      '"Gives self +5 Perception and Sense Motive for %{lvl*10} min"',
  'Phantasmal Revenge':
    'School="Illusion (Phantasm) [Fear,Mind-Affecting]" ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"Spectre from a touched corpse dead up to %{lvl} days finds its killer and inflicts %{lvl*10} HP (save Will upon interaction disbelieves; Fortitude after Will failure inflicts 5d6+%{lvl} HP); reveals to self whether the spectre killed its target, and can be cast only once per corpse"',
  'Phantasmal Web':
    'School="Illusion (Phantasm) [Mind-Affecting]" ' +
    'Level=B5,Insanity6,S5,W5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' %{lvl} targets in a 15\' radius suffer entanglement (save Will disbelieves) and nauseated (save Fortitude each rd negates) for %{lvl} rd"',
  'Pied Piping':
    'School="Enchantment (Compulsion) [Mind-Affecting,Sonic]" ' +
    'Level=B6 ' +
    'Description=' +
      '"Causes creatures within 90\' with a specified physical trait to move toward and follow self (save Will negates) for concentration + %{lvl} rd; those affected will not endanger themselves and will defend themselves if attacked"',
  'Pillar Of Life':
    'School="Conjuration (Healing) [Light]" ' +
    'Level=C5,O5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a 5\' square of positive energy that restores 2d8+%{lvl<?20} hit points on first contact for %{lvl} rd; undead instead suffer %{lvl<?10}d6 HP, or %{lvl<?10}d8 HP if light-sensitive"',
  'Planar Adaptation':
    'School=Transmutation ' +
    'Level=Alchemist5,C4,O4,S5,W5,Summoner5 ' +
    'Description=' +
      '"Gives self immunity to environmental harm from a chosen plane and resistance 20 to an associated energy type for %{lvl} hr"',
  'Mass Planar Adaptation':
    'School=Transmutation ' +
    'Level=S7,W7,Summoner6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Gives %{lvl} targets in a 15\' radius immunity to environmental harm from a chosen plane and resistance 20 to an associated energy type (save Will negates) for %{lvl} hr"',
  'Pox Pustules':
    'School=Necromancy ' +
    'Level=D2,S2,W2,Witch2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Inflicts sickened and -4 Dexterity (save Fortitude negates; spending a move action scratching negates sickened for 1 rd) for %{lvl} min"',
  'Protective Spirit':
    'School="Conjuration (Creation)" ' +
    'Level=R2 ' +
    'Description=' +
      '"Creates a protective force whose successful +%{baseAttack+dexterityModifier} attacks negate %{dexterityModifier>?1} AOO on self each rd for %{lvl} rd"',
  'Purging Finale':
    'School="Conjuration (Healing)" ' +
    'Level=B3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Allows ending a Bardic Performance to remove a choice of cowering, dazzled, exhausted, paralyzed, shaken, or stunned from the living target (save Will negates)"',
  'Purified Calling':
    'School="Conjuration (Healing)" ' +
    'Level=Summoner4 ' +
    'Description=' +
      '"Subsequent summons brings eidolon restored to full hit points and with any ability damage and temporary conditions removed"',
  'Putrefy Food And Drink':
    'School=Transmutation ' +
    'Level=Witch0 ' +
    'Description=' +
      '"R10\' Destroys a single potion or elixir or fouls %{lvl} cubic feet of food and water, including holy water (save Will negates)"',

  'Rally Point':
    'School="Enchantment (Compulsion) [Good,Mind-Affecting]" ' +
    'Level=P1 ' +
    'Description=' +
      '"R5\' Creates a 5\' square that gives good creatures +2 attacks, +2 saves, and %{lvl*2} temporary hit points for 1 rd on their first pass through it (save Will negates) for %{lvl} min"',
  'Rampart':
    'School="Conjuration (Creation) [Earth]" ' +
    'Level=D7,S7,W7 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a %{lvl//2*10}\' wall or a %{3+lvl}\' radius ring of packed earth and stone, 10\' high and 5\' thick; each 5\' section has hardness 0 and 180 hit points and requires a DC 20 Climb check to climb over and a DC 60 Strength check to break"',
  'Rebuke':
    'School="Evocation [Sonic]" ' +
    'Level=Inquisitor4 ' +
    'Description=' +
      '"Inflicts on foes within 20\' %{lvl//2<?5}d8 HP, half sonic and half divine, and staggered for 1 rd%{deity!=\'None\'?\', or \'+(lvl<?10)+\'d6 HP and stunned for 1d4 rd on worshipers of \' + deity : \'\'} (save Fortitude half HP only)"',
  'Rejuvenate Eidolon':
    'School="Conjuration (Healing)" ' +
    'Level=Summoner3 ' +
    'Description=' +
      '"Touched eidolon regains 3d10+%{lvl<?10} hit points"',
  'Greater Rejuvenate Eidolon':
    'School="Conjuration (Healing)" ' +
    'Level=Summoner5 ' +
    'Description=' +
      '"Touched eidolon regains 5d10+%{lvl<?20} hit points"',
  'Lesser Rejuvenate Eidolon':
    'School="Conjuration (Healing)" ' +
    'Level=Summoner1 ' +
    'Description=' +
      '"Touched eidolon regains 1d10+%{lvl<?5} hit points"',
  'Residual Tracking':
    'School=Divination ' +
    'Level=R1 ' +
    'Description=' +
      '"Gives self a vision of the creation of a touched footprint"',
  'Resounding Blow':
    'School="Evocation [Sonic]" ' +
    'Level=Antipaladin4,Inquisitor5,Paladin4 ' +
    'Description=' +
      '"Enhances the held weapon to inflict +1d6 HP sonic, staggered for 1 rd while using Judgment or Smite, plus stunned for 1 rd and deafened 1d6 rd on a critical hit, (save Fortitude HP only) for %{lvl} rd; releasing the weapon ends the spell"',
  'Rest Eternal':
    'School=Necromancy ' +
    'Level=Ancestors4,C4,O4,D5,Witch5 ' +
    'Description=' +
      '"Curses the touched corpse to require a DC %{lvl+11} caster check to communicate, resurrect, or animate"',
  'Restful Sleep':
    'School=Necromancy ' +
    'Level=B1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' %{lvl} targets in a 15\' radius regain level x 2 hit points from 8 hr sleep and level x 3 hit points from a full day\'s rest (save Fortitude negates)"',
  'Resurgent Transformation':
    'School="Conjuration (Healing)" ' +
    'Level=Alchemist5 ' +
    'Description=' +
      '"Prepares contingent effects evoked the first time within %{lvl} hr that self is reduced to %{hitPoints//4} hit points: restores 4d8+%{lvl<?25} (maximum 25) hit points, inflicts 1d4 points of Intelligence and Wisdom damage, and gives +4 Constitution, +4 Strength, DR 5/-, and Haste effects for %{lvl} rd; afterward, inflicts exhaustion and 1d4 points Constitution damage, and, on a second use within 24 hr, an additional 1d4 points Constitution damage and death (save Fortitude DC 15 Constitution damage only)"',
  'Retribution':
    'School="Necromancy [Evil]" ' +
    'Level=Inquisitor3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Inflicts on a target who just damaged self -4 attack, skill checks, and ability checks for %{lvl} rd (save Fortitude effects last 1 rd%{deity != \'None\' ? \'; worshipers of \' + deity + \' suffer -2 on the save\' : \'\'})"',
  'Reviving Finale':
    'School="Conjuration (Healing)" ' +
    'Level=B3 ' +
    'Description=' +
      '"Allows ending a Bardic Performance to restore 2d6 hit points to allies within 20\' (save Will half)"',
  'Righteous Vigor':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=Inquisitor3,P2 ' +
    'Description=' +
      '"Gives touched 1d8 temporary hit points and a +1 cumulative attack bonus vs. each time it hits a foe (20 temporary hit points and +4 attack maximum, and a miss resets the attack bonus to +0) (save Will negates) for %{lvl} rd"',
  'River Of Wind':
    'School="Evocation [Air]" ' +
    'Level=D4,O4,S4,W4 ' + // Oracle Wind
    'Description=' +
      '"5\'x120\' line inflicts 4d6 HP nonlethal and knocked prone initially (save Fortitude half HP only), then 2d6 HP nonlethal, pushed 20\', and knocked prone (save Fortitude 1d6 HP only) for %{lvl-1} rd"',

  'Sacred Bond':
    'School="Conjuration (Healing)" ' +
    'Level=C3,Inquisitor2,O3,P2 ' +
    'Description=' +
      '"Allows self and touched to cast touch healing spells on each other at R%{25+lvl//2*5}\' (save Will negates) for %{lvl*10} min"',
  'Sacrificial Oath':
    'School=Abjuration ' +
    'Level=Martyr6,P4 ' +
    'Description=' +
      '"Allows self to suffer damage and negative effects instead of the touched creature (save Fortitude negates), with refusal to do so inflicting %{constitution} HP on self each time, for %{lvl} min; moving out of sight ends the spell"',
  'Saddle Surge':
    'School=Transmutation ' +
    'Level=P2 ' +
    'Description=' +
      '"Gives self +1 Ride and self and mount each +1 damage per 5\' of movement (maximum +%{lvl}) for %{lvl} rd; dismounting ends the spell"',
  'Sanctify Armor':
    'School="Abjuration [Good]" ' +
    'Level=Inquisitor4,P3 ' +
    'Description=' +
      '"Gives touched armor a +%{lvl//4<?20} enhancement bonus, and gives DR 5/evil while using Judgment or Smite features, (save Will negates) for %{lvl} min"',
  'Saving Finale':
    'School="Evocation [Mind-Affecting]" ' +
    'Level=B1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Allows ending a Bardic Performance to give the living target a reroll on a failed save"',
  'Scent Trail':
    'School=Transmutation ' +
    'Level=D2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' %{lvl} designated creatures in a 15\' radius gain +20 Survival to follow the target\'s trail (save Fortitude negates) and the ability to understand scent messages left along it with a DC 20 Survival check, with a -1 penalty for each word or emotion in the message, for %{lvl} hr"',
  'Screech':
    'School="Evocation [Sonic]" ' +
    'Level=Witch3 ' +
    'Description=' +
      '"Foes within 30\' immediately provoke AOO (save Fortitude negates)"',
  'Sculpt Corpse':
    'School=Necromancy ' +
    'Level=S1,W1 ' +
    'Description=' +
      '"Reshapes a touched corpse to look like another creature (save Will detects for suspicious observers and those familiar with the new form)"',
  'Seamantle':
    'School="Conjuration (Creation) [Water]" ' +
    'Level=D8,O8,S8,W8,Witch8 ' + // Oracle Waves, Witch Water
    'Description=' +
      '"30\' high water column around self inflicts DC 20 + spell level caster level checks on fire spells to take effect, suppresses the <i>flaming</i> and <i>flaming burst</i> properties of weapons (save Fortitude negates) for 1d4 rd, and gives self a +8 cover bonus to Armor Class, +4 Reflex, a 30\' slam attack that inflicts 1d%{size==\'Small\'?3:size==\'Large\'?6:4} HP bludgeoning, and a standard action touch that extinguishes fires for %{lvl} min"',
  'Seek Thoughts':
    'School="Divination [Mind-Affecting]" ' +
    'Level=Alchemist3,B3,Inquisitor3,Summoner3,Thought3,S3,W3,Witch3 ' +
    'Description=' +
      '"40\' radius reveals the number of creatures, as well as the location of those visible, who are thinking about a specified topic (save Will negates) for concentration up to %{lvl} min"',
  'Shadow Projection':
    'School="Necromancy [Evil]" ' +
    'Level=S4,W4 ' +
    'Description=' +
      '"Detaches self shadow as an undead shadow, making the body comatose, for %{lvl} hr; death of the shadow ends the spell and reduces the body to dying with -1 hit points"',
  'Share Language':
    'School=Divination ' +
    'Level=B1,C2,D2,Language2,O2,S2,W2 ' +
    'Description=' +
      '"Allows the touched creature to read, speak, and understand %{lvl//5+1} language%{lvl>4?\'s\':\'\'} that self knows (save Will negates) for 24 hr"',
  'Share Senses':
    'School="Divination (Scrying)" ' +
    'Level=S4,W4,Witch3 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Allows self to use a choice of familiar\'s hearing, sight, or smell (save Will negates) for %{lvl} min; can use a standard action each rd to change the sense"',
  'Shared Wrath':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=Inquisitor4 ' +
    'Description=' +
      '"Gives %{lvl} targets in a 15\' radius +%{1>?lvl//3<?3} attack, damage, and spell resistance checks%{lvl>=12?\', plus a doubled critical threat range,\':\'\'} (save Will negates) vs. the target for 1 min"',
  'Shifting Sand':
    'School="Transmutation [Earth]" ' +
    'Level=D3,S3,W3 ' +
    'Description=' +
      '"R%{100+lvl*10}\' 10\' radius earth or sand creates difficult terrain, inflicts -%{lvl} Acrobatics, and entangles (save Reflex negates; moving while entangled requires another save that inflicts knocked prone on failure) for %{lvl} rd; can use a move action each rd to move the effect 10\'"',
  'Sift':
    'School=Divination ' +
    'Level=B0,Inquisitor0 ' +
    'Description=' +
      '"R30\' Allows self to use Perception with a -5 penalty to look for fine details and hidden features at range"',
  'Sirocco':
    'School="Evocation [Air,Fire]" ' +
    'Level=D6,O6,Storms6,S6,W6 ' + // Oracle Wind
    'Description=' +
      '"R%{100+lvl*10}\' 60\' high, 20\' radius cylinder inflicts 4d6+%{lvl} HP fire, fatigued, and knocked prone (save Fortitude half HP and fatigued only; creatures with the water subtype suffer a -4 penalty on the save and double HP on failure) and inflicts falling damage on flying creatures (save Fly DC 15 negates) for %{lvl} rd"',
  'Sleepwalk':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=Inquisitor4,Witch4 ' +
    'Description=' +
      '"Causes the touched unconscious creature to get up and move at half speed (save Will negates) for %{lvl} hr"',
  'Slipstream':
    'School="Conjuration (Creation) [Water]" ' +
    'Level=D2,O2,Oceans2,R2,S2,W2,Witch2 ' + // Oracle Waves, Witch Water
    'Description=' +
      '"Creates a wave that gives touched +10 Speed on flat ground, +20 Speed when moving downhill, and a +20 swim Speed, (save Reflex negates) for %{lvl*10} min"',
  'Snake Staff':
    'School=Transmutation ' +
    'Level=C5,D5,O5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Transforms sticks in 15\' radius into up to %{lvl} telepathically controlled snakes (save Will negates) for %{lvl} rd; a venomous snake counts as 1 snake, a constrictor as 2, an advanced snake as +1, and a giant snake as +2"',
  'Solid Note':
    'School="Conjuration (Creation)" ' +
    'Level=B1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Transforms a note into a hand-sized physical object with %{lvl+10} Strength, %{10+charismaModifier} Armor Class, and %{2 + baseAttack + charismaModifier} CMD that resists movement for concentration + %{lvl} rd"',
  'Spark':
    'School="Evocation [Fire]" ' +
    'Level=Talent0,B0,C0,D0,O0,S0,W0,Witch0 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Sets an unattended Fine flammable object on fire (save Fortitude negates)"',
  'Spiked Pit':
    'School="Conjuration (Creation)" ' +
    'Level=Caves3,S3,W3,Summoner3 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a 10\'x10\', %{lvl//2*10<?50}\' deep extradimensional pit for %{lvl+1} rd; creatures on top of or adjacent to the pit fall in (save Reflex negates; adjacent creatures save at +2) and suffer +2d6 HP piercing; crawling out requires a DC 20 Climb check and inflicts 1d6 HP piercing each rd"',
  'Spiritual Ally':
    'School="Evocation [Force]" ' +
    'Level=C4,O4 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a force being that can be moved 30\' as a swift action, counts as an ally for the purpose of flanking, and makes +%{baseAttack+wisdomModifier}%{baseAttack>=5?\'/+\'+(baseAttack-5+wisdomModifier):\'\'}%{baseAttack>=10?\'/+\'+(baseAttack-10+wisdomModifier):\'\'} attacks each rd that inflict 1d10+%{lvl//3<?5} HP, for %{lvl} rd; the first attack on a target is subject to SR, and failure to overcome it ends the spell"',
  'Spite':
    'School=Abjuration ' +
    'Level=Witch4 ' +
    'Description=' +
      '"Prepares a chosen touch spell of up to level 4 to affect the source of the first successful melee attack or combat maneuver targeting self within %{lvl} hr"',
  'Stay The Hand':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=P4 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Negates the target\'s attack (save Will inflicts -5 attack and damage) and inflicts -2 attack and damage when attacking the same creature for %{lvl} rd"',
  'Stone Call':
    'School="Conjuration (Creation) [Earth]" ' +
    'Level=D2,O2,R2,S2,W2 ' + // Oracle Stone
    'Description=' +
      '"R%{100+lvl*10}\' 40\' radius inflicts 2d6 HP bludgeoning for 1 rd, then difficult terrain for %{lvl-1} rd"',
  'Stone Fist':
    'School="Transmutation [Earth]" ' +
    'Level=Alchemist1,D1,S1,W1 ' +
    'Description=' +
      '"Enhances self unarmed attacks to inflict 1d%{size==\'Small\'?4:6} HP bludgeoning without provoking AOO and to ignore object hardness up to 7 for %{lvl} min"',
  'Stormbolts':
    'School="Evocation [Electricity]" ' +
    'Level=C8,D8,O8,S8,W8,Witch8 ' +
    'Description=' +
      '"Targets within 30\' suffer %{lvl}d8 HP electricity and stunned for 1 rd (save Fortitude half HP only)"',
  'Strong Jaw':
    'School=Transmutation ' +
    'Level=D4,R3 ' +
    'Description=' +
      '"Causes the touched natural weapon to inflict damage as a creature 2 sizes larger (save Fortitude negates) for %{lvl} min"',
  'Stumble Gap':
    'School="Conjuration (Creation)" ' +
    'Level=S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' 5\' square inflicts 1d6 HP and knocked prone (save Reflex inflicts -1 on all rolls for 1 rd) for %{lvl+1} rd"',
  'Stunning Finale':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Allows ending a Bardic Performance to inflict stunned for 1 rd (save Fortitude inflicts staggered for 1 rd) on 3 targets in a 15\' radius"',
  'Suffocation':
    'School=Necromancy ' +
    'Level=Murder5,S5,W5,Witch5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Living target drops to 0 hit points in the next rd (save Fortitude inflicts staggered for 1 rd), then drops to -1 hit points in the second rd (save Fortitude delays for 1 rd), then dies in the third rd (save Fortitude delays for 1 rd) for 3 rd"',
  'Mass Suffocation':
    'School=Necromancy ' +
    'Level=Murder9,S9,W9,Witch9 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' %{lvl//2} living targets in a 15\' radius drop to 0 hit points in the next rd (save Fortitude inflicts staggered for 1 rd), then drop to -1 hit points in the second rd (save Fortitude delays for 1 rd), then die in the third rd (save Fortitude delays for 1 rd) for %{lvl} rd"',
  'Summon Eidolon':
    'School="Conjuration (Summoning)" ' +
    'Level=Summoner2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons eidolon companion, subject to <i>Protection From Evil</i> and dismissal via <i>Dispel Magic</i>, for %{lvl} min"',
  'Swarm Skin':
    'School=Transmutation ' +
    'Level=D6,Witch6 ' +
    'Description=' +
      '"Transforms self flesh into controlled swarms until they are destroyed or ordered to return to bones; can divide %{lvl} levels among swarms of spiders (costs 2), rats (costs 4), crabs or wasps (cost 6 each), centipedes or leeches (cost 8 each), and army ants (cost 10)"',

  'Thorn Body':
    'School=Transmutation ' +
    'Level=Alchemist3,D4 ' +
    'Description=' +
      '"Grows spines on self that cause foe non-reach melee hits to inflict 1d6+%{lvl<?15} HP piercing on the attacker, foe grapples 2d6+%{lvl<?15} HP, and self unarmed attacks +1d6 HP, for %{lvl} rd"',
  'Threefold Aspect':
    'School=Transmutation ' +
    'Level=D5,Witch4 ' +
    'Description=' +
      '"Allows self to transform freely between young adult (gives +2 Dexterity, +2 Constitution, and -2 Wisdom), adult (gives +2 Wisdom, +2 Intelligence, and -2 Dexterity), and elderly (gives +4 Wisdom, +4 Intelligence, -2 Strength, and -2 Dexterity) for 24 hr"',
  'Thundering Drums':
    'School="Evocation [Sonic]" ' +
    'Level=B3 ' +
    'Description=' +
      '"15\' cone inflicts %{lvl<?5}d8 HP sonic and knocked prone (save Fortitude half HP only)"',
  'Timely Inspiration':
    'School=Divination ' +
    'Level=B1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Allows the target to add %{lvl//5<?3} to a failed attack or skill roll (save Will negates)"',
  'Tireless Pursuers':
    'School=Transmutation ' +
    'Level=Inquisitor4,R3 ' +
    'Description=' +
      '"Negates travel fatigue suffered by self and %{lvl//3} touched and reduces by half the damage from hustling and forced march, for %{lvl} hr; lingering nonlethal damage inflicts fatigue afterward"',
  'Tireless Pursuit':
    'School=Transmutation ' +
    'Level=Inquisitor1,R1 ' +
    'Description=' +
      '"Negates travel fatigue suffered by self and reduces by half the damage from hustling and forced march, for %{lvl} hr; lingering nonlethal damage inflicts fatigue afterward"',
  'Touch Of Gracelessness':
    'School=Transmutation ' +
    'Level=B1,S1,W1 ' +
    'Description=' +
      '"Touch inflicts 1d6+%{lvl//2<?5} Dexterity damage, knocked prone when moving at more than half Speed, and flying maneuverability reduced by 1 step (save Fortitude half Dexterity damage only) for %{lvl} rd"',
  'Touch Of The Sea':
    'School=Transmutation ' +
    'Level=Alchemist1,D1,O1,S1,W1 ' + // Oracle Waves
    'Description=' +
      '"Gives touched +30 swim Speed, +8 Swim, and the abilities to take 10 when distracted and to run while swimming, (save Fortitude negates) for %{lvl} min"',
  'Transmogrify':
    'School=Transmutation ' +
    'Level=Summoner4 ' +
    'Description=' +
      '"Replaces evolutions applied to eidolon and self with other choices (save Will negates); can be cast only once per day"',
  'Transmute Potion To Poison':
    'School=Transmutation ' +
    'Level=Alchemist2 ' +
    'Description=' +
      '"Allows using any potion within 1 rd to apply a poison lasting %{lvl} min to a weapon; the poison derived from a potion of level 0, 1, 2, or 3 inflicts 1 point of Dexterity damage per rd for 2 rd (save Fortitude DC 10 ends), 1d2 points of Dexterity damage per rd for 4 rd (save Fortitude DC 11 ends), 1d4 points of Strength damage for 6 rd (save Fortitude DC 13 ends), or 1d4 points of Constitution damage for 6 rd (save Fortitude two consecutive DC 14 saves end)"',
  'Treasure Stitching':
    'School=Transmutation ' +
    'Level=B4,C4,O4,S5,W5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Transforms objects within a 10 foot cube into embroidery (save Fortitude negates) for %{lvl} dy"',
  'True Form':
    'School=Abjuration ' +
    'Level=D4,S4,W4 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Removes polymorph effects from %{lvl//3} targets in a 15\' radius (save Will negates for the polymorph ability, and a second, full-rd save during the duration after a failure ends) for %{lvl} rd; reversing a polymorph spell requires a DC 11 + effect level caster level check (+15 maximum)"',
  'Tsunami':
    'School="Conjuration (Creation) [Water]" ' +
    'Level=D9,O9,Oceans9,S9,W9,Witch9 ' + // Oracle Waves, Witch Water
    'Description=' +
      '"R%{400+lvl*40}\' 10\'x10\'x%{lvl*2}\' wave moves 30\' each rd (60\' over water), inflicts 8d6 HP bludgeoning (save Fortitude half), and makes +%{lvl+8+(intelligenceModifier>?charismaModifier>?wisdomModifier)} combat maneuvers to knock down and sweep away creatures, inflicting 6d6 HP on them each rd (successful combat maneuver or Swim check ends), for 5 rd"',
  'Twilight Knife':
    'School="Evocation [Force]" ' +
    'Level=S3,W3,Witch3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates a force knife that flanks and makes +%{baseAttack+(intelligenceModifier>?charismaModifier)} attacks on the same foe as self, inflicting 1d4 HP, plus %{lvl//4}d6 HP from Sneak Attack, for %{lvl} rd; the first attack on a target is subject to SR, and failure to overcome it ends the spell"',
  'Twin Form':
    'School=Transmutation ' +
    'Level=Alchemist6 ' +
    'Description=' +
      '"Splits self into two, starting each copy with the same statistics and hit points and allowing acting from either for %{lvl} rd, with the unused one unable to take actions other than moving; consumption of or damage to equipment on either affects the equipment on both, the death of either copy ends the spell, and the death of the copy in use inflicts stunned until the start of the next turn"',

  'Unfetter':
    'School=Transmutation ' +
    'Level=Summoner1 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Negates eidolon distance limit and damage sharing (save Will negates) for %{lvl*10} min"',
  'Universal Formula':
    'School=Transmutation ' +
    'Level=Alchemist4 ' +
    'Description=' +
      '"Causes an extract to affect self as any known extract of up to level 3"',
  'Unwilling Shield':
    'School=Necromancy ' +
    'Level=B5,Inquisitor5,S6,W6,Witch6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Gives self a +1 luck bonus to Armor Class and saves and transfers half of any damage taken to the target (save Will negates) for %{lvl} rd"',
  'Unwitting Ally':
    'School="Enchantment (Charm) [Mind-Affecting]" ' +
    'Level=B0 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes the living target to count as an ally of self and not of foes for flanking purposes (save Will negates) for 1 rd"',

  'Vanish':
    'School="Illusion (Glamer)" ' +
    'Level=B1,S1,W1 ' +
    'Description=' +
      '"Makes touched invisible (save Will negates) for %{lvl<?5} rd; target attacking ends the spell"',
  'Veil Of Positive Energy':
    'School="Abjuration [Good]" ' +
    'Level=P1 ' +
    'Description=' +
      '"Gives self a +2 sacred bonus to Armor Class and saves vs. undead for %{lvl*10} min; can be dismissed early to inflict %{lvl} HP on undead within 5\'"',
  'Venomous Bolt':
    'School=Necromancy ' +
    'Level=R3 ' +
    'Description=' +
      '"Enhances an arrow or bolt fired immediately to also inflict 1d3 Constitution damage per rd (save Fortitude ends) for 6 rd"',
  'Versatile Weapon':
    'School=Transmutation ' +
    'Level=B2,R2,S3,W3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Enhances the target weapon or up to 50 projectiles in a container to make +%{lvl//4<?4} attacks and inflict +%{lvl//4<?4} HP, bypassing a choice of DR: bludgeoning, cold iron, piercing, silver, or slashing, (save Will negates) for %{lvl} hr"',
  'Vomit Swarm':
    'School="Conjuration (Summoning)" ' +
    'Level=Alchemist2,Witch2 ' +
    'Description=' +
      '"Allows self to create and control the movement of a swarm of spiders%{lvl>=15?\', wasps, or army ants\':lvl>=7?\' or wasps\':\'\'} that attacks all other creatures for %{lvl} rd"',
  'Vortex':
    'School="Evocation [Water]" ' +
    'Level=D7,O7,S7,W7,Witch7 ' + // Oracle Waves, Witch Elements
    'Description=' +
      '"R%{400+lvl*40}\' Creates in a body of liquid a 15\' radius, 50\' deep whirlpool that inflicts 3d6 HP bludgeoning on Large and smaller creatures (save Reflex negates), then 1d8 HP bludgeoning each rd on Medium and smaller creatures who fail their initial save (save Reflex negates) for %{lvl-1} rd or until deliberately ejected; boats up to 30\' long suffer 6d6 HP and are pulled into the current (a successful DC 25 Profession (Sailor) check reduces the damage by half and leaves the boat free of the current), and longer boats suffer half HP only"',

  'Wake Of Light':
    'School="Evocation [Good]" ' +
    'Level=P2 ' +
    'Description=' +
      '"Creates a 10\'x120\' trail behind mount that makes difficult terrain normal for good creatures and normal terrain difficult for evil creatures for %{lvl} rd"',
  'Wall Of Lava':
    'School="Conjuration (Creation) [Earth,Fire]" ' +
    'Level=D8,S8,W8 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates %{lvl} contiguous 5\'x5\'x%{lvl//4}\\" wall sections, each with hardness 4 and 90 hit points, that inflict 2d4 HP fire to creatures within 10\' and 1d4 HP fire to those within 20\' for %{lvl} rd; weapon strikes on the wall inflict 2d6 HP fire to the weapon, and passage through requires a DC 25 Strength check and inflicts 20d6 HP fire; allows a R60\' ranged touch attack once per rd as a move action that inflicts 10d6 HP fire but destroys 1d4 wall sections; all damage from the wall continues to inflict half HP for 1d3 rd after exposure ends"',
  'Wall Of Suppression':
    'School=Abjuration ' +
    'Level=S9,W9 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a %{lvl*2*5} square foot area for %{lvl*10} min that suppresses passing magic effects and spells up to caster level %{lvl} for %{lvl} rd"',
  'Wandering Star Motes':
    'School="Illusion (Pattern) [Light,Mind-Affecting]" ' +
    'Level=B4,S4,W4,Witch4 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Inflicts on the living target loss of concealment and dazed (save Will each rd ends the daze and transfers the spell 30\' to the nearest previously-untargeted foe) for %{lvl} rd"',
  'Ward The Faithful':
    'School=Abjuration ' +
    'Level=Inquisitor3 ' +
    'Description=' +
      '"10\' radius around touched gives to fellow believers a +%{lvl>=18?4:lvl>=12?3:2} deflection bonus to Armor Class and a +2 resistance bonus to saves (save Will negates) for %{lvl*10} min"',
  'Weapon Of Awe':
    'School=Transmutation ' +
    'Level=C2,Inquisitor2,O2,P2 ' +
    'Description=' +
      '"Enchants the touched weapon or unarmed strike (save Will negates) for %{lvl} min, giving it a +2 sacred bonus to damage and critical hits that inflict shaken for 1 rd"',
  'Winds Of Vengeance':
    'School="Evocation [Air]" ' +
    'Level=C9,D9,O9,S9,W9,Wind9 ' +
    'Description=' +
      '"Gives self a 60\' fly Speed with perfect maneuverability, breathable air, and immunity to wind, gas, and ranged weapons; inflicts on melee attackers 5d8 HP bludgeoning and knocked prone, or blown away if flying (save Fortitude half HP only; Huge flying creatures are checked instead), for %{lvl} min"',
  'World Wave':
    'School="Transmutation [Earth,Water]" ' +
    'Level=D9,Exploration9,O9,S9,W9 ' + // Oracle Nature
    'Description=' +
      '"Allows self and %{lvl} designated creatures to ride a 20\'x%{lvl*10}\' section of natural terrain that forms a 30\' wave for %{lvl} rd or a 5\' swell for %{lvl} hr, moves %{speed*8}\' per rd, and inflicts 6d6 HP (wave) or 1d6 HP (swell) bludgeoning on non-natural objects in its path; constructs and undead suffer double damage"',
  'Wrath':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=Inquisitor1 ' +
    'Description=' +
      '"Gives self +%{1>?lvl//3<?3} attack, damage, and spell resistance checks%{lvl>=12?\', plus a doubled critical threat range,\':\'\'} vs. the target for 1 min"',
  'Wrathful Mantle':
    'School="Evocation [Force,Light]" ' +
    'Level=C3,O3,P3 ' +
    'Description=' +
      '"Gives touched a +%{lvl//4<?5} resistance bonus to saves (save Will negates) for %{lvl} min; the target can dismiss the spell to inflict 2d8 HP force on all creatures within 5\'"'

};
PFAPG.SPELLS_LEVELS_ADDED = {

  'Acid Splash':'Inquisitor0,Summoner0',
  'Aid':'Alchemist2,Curse2,Inquisitor2,O2,Tactics2',
  'Air Walk':'Alchemist4,O4,Wind4',
  'Alarm':'Home1,Inquisitor1,Summoner1',
  'Align Weapon':
    'Agathion2,"Archon Good2","Archon Law2","Azata Chaos2","Azata Good2",Daemon2,"Demon Chaos2","Demon Evil2","Devil Evil2","Devil Law2",Inevitable2,Inquisitor2,O2,Protean2',
  'Alter Self':'Alchemist2,Summoner2,Witch2',
  'Analyze Dweomer':'Alchemist6,Arcane6,Witch6',
  'Animal Growth':'Witch5', // Witch Animals
  'Animal Shapes':
    'Feather7,Fur7,O8,Witch8', // Oracle Nature; Witch Agility, Animals
  'Animate Dead':'Antipaladin3,O3,Souls3,Undead3,Witch4', // Witch Plague
  'Animate Objects':'O6,Witch6',
  'Animate Plants':'Decay7,Growth7',
  'Animate Rope':'Construct1,Witch1', // Witch Trickery
  'Antilife Shell':'Fur6,O6,Souls6,Witch6', // Witch Animals
  'Antimagic Field':'Defense6,Divine6,Purity6,O8',
  'Antipathy':'Summoner6,Witch8',
  'Arcane Eye':'Alchemist4,Arcane4,O4,Witch4', // Rage Prophet
  'Arcane Lock':'Wards1',
  'Arcane Mark':'Summoner0,Witch0',
  'Arcane Sight':'Alchemist3,Inquisitor3,Witch3',
  'Astral Projection':'O9,Witch9',
  'Atonement':'Inquisitor5,O5,Purity5',
  'Augury':'Fate2,O2,Witch2',
  'Awaken':'O5', // Oracle Nature
  'Baleful Polymorph':'Summoner4,Witch5',
  'Bane':'Antipaladin1,Curse1,Inquisitor1,O1',
  'Banishment':'Inquisitor5,O6,Summoner5',
  'Barkskin':'Alchemist2,Decay2,Defense2,Growth2,O2,Summoner2', // Oracle Nature
  "Bear's Endurance":
    'Alchemist2,O2,Summoner2,Witch2', // Witch Endurance, Transformation
  'Beast Shape I':'Alchemist3,Fur3,Witch3', // Witch Transformation
  'Beast Shape II':'Alchemist4,Witch4', // Witch Transformation
  'Beast Shape III':'Alchemist5,Feather5,Fur5,Witch5', // Witch Transformation
  'Beast Shape IV':'Alchemist6,Witch7', // Witch Animals
  'Bestow Curse':'Antipaladin3,Curse3,O3,Witch3',
  'Binding':'Summoner6',
  'Black Tentacles':'Summoner3,Witch4',
  'Blade Barrier':'Blood6,Inquisitor6,O6,Tactics6',
  'Blasphemy':'Daemon7,"Demon Evil7","Devil Evil7",Inquisitor6,O7',
  'Bleed':'Inquisitor0,O0,Witch0',
  'Bless':'Family1,Inquisitor1,Leadership1,O1,Resolve1',
  'Bless Water':'Divine2,Inquisitor1,O1,Witch1', // Witch Water
  'Bless Weapon':'Heroism2',
  'Blight':'Seasons4,Witch5',
  'Blindness/Deafness':'Antipaladin2,Loss2,Night2,O3,Witch2',
  'Blink':'Witch3', // Witch Deception
  'Blur':'Alchemist2,Summoner2',
  'Break Enchantment':
    'Curse5,Fate5,Inquisitor5,O5,Restoration5,Revolution5,Witch5',
  'Breath Of Life':'O5',
  "Bull's Strength":
    'Alchemist2,Antipaladin2,Ferocity2,O2,Rage2,Resolve2,Summoner2,Witch2', // Witch Strength
  'Burning Hands':'Ash1,O1,Smoke1,Witch1', // Oracle Flame
  'Call Lightning':'Catastrophe3,Seasons3,Storms3',
  'Call Lightning Storm':'Storms5',
  'Calm Animals':'Feather1',
  'Calm Emotions':'Family2,Inquisitor2,O2',
  "Cat's Grace":'Alchemist2,Summoner2,Witch2', // Witch Agility
  'Cause Fear':'Antipaladin1,Daemon1,Inquisitor1,Murder1,O1,Undead1,Witch1',
  'Chain Lightning':'Cloud6,O6,Witch7', // Oracle Heavens
  'Chaos Hammer':'"Azata Chaos4","Demon Chaos4",Inquisitor4,O4,Protean4',
  'Charm Animal':'O1,Witch1', // Oracle Nature; Witch Animals
  'Charm Monster':'Love5,Lust5,Summoner3,Witch4',
  'Charm Person':'Love1,Lust1,Witch1',
  'Chill Touch':'Witch1',
  'Circle Of Death':'Inquisitor6,O6', // Oracle Bones
  'Clairaudience/Clairvoyance':'Witch3',
  'Clenched Fist':'Ferocity8,Resolve8',
  'Clone':'Witch8',
  'Cloudkill':'Witch5',
  'Cloak Of Chaos':'"Azata Chaos8","Demon Chaos8",O8,Protean8',
  'Color Spray':'O1', // Oracle Heavens
  'Command':
    'Antipaladin1,"Devil Evil1","Devil Law1",Inquisitor1,O1,Toil1,Witch1',
  'Command Plants':'Growth4',
  'Command Undead':'Inevitable3,Witch2', // Witch Plague
  'Commune':'Inquisitor5,O5',
  'Comprehend Languages':
    'Alchemist1,Inquisitor1,Language1,Memory1,O1,Thought1,Witch1',
  'Cone Of Cold':'Ice6,Oceans6,Witch6',
  'Confusion':'Deception4,Lust4,Thievery4,Witch4',
  'Consecrate':'Inquisitor2,O2',
  'Contact Other Plane':'Alchemist5,O5,Summoner4,Witch5', // Oracle Lore
  'Contagion':'Antipaladin3,Decay3,O3,Witch3', // Witch Plague
  'Continual Flame':'Day2,Inquisitor3,O3',
  'Control Plants':'Decay8,Growth8',
  'Control Undead':'O7,Witch7', // Oracle Bones; Witch Plague
  'Control Water':'Ice4,O4,Oceans4,Witch4', // Witch Water
  'Control Weather':'Catastrophe7,O7,Seasons7,Storms7,Witch7',
  'Control Winds':'Cloud5,O5,Seasons6,Wind5', // Oracle Wind
  'Create Food And Water':'Family3,O3',
  'Create Greater Undead':'Murder8,O8,Undead8,Witch8', // Witch Plague
  'Create Undead':'Murder6,O6,Undead6,Witch6', // Witch Plague
  'Create Water':'Inquisitor0,O0',
  'Creeping Doom':'O7,Summoner5', // Oracle Nature
  'Crushing Hand':'Ferocity9,Resolve9',
  'Crushing Despair':'Witch4',
  'Cure Critical Wounds':'Alchemist4,Inquisitor4,O4,Resurrection4,Witch5',
  'Cure Light Wounds':
    'Alchemist1,Inquisitor1,O1,Restoration1,Resurrection1,Witch1',
  'Cure Moderate Wounds':'Alchemist2,Inquisitor2,O2,Resurrection2,Witch2',
  'Cure Serious Wounds':
    'Alchemist3,Inquisitor3,O3,Restoration3,Resurrection3,Witch4',
  'Curse Water':'Antipaladin1,Inquisitor1,O1,Witch1', // Witch Water
  'Dancing Lights':'Witch0',
  'Darkness':'Antipaladin2,Inquisitor2,O2,Witch2', // Witch Shadow
  'Darkvision':'Alchemist2,Antipaladin2',
  'Daylight':'Day3,Inquisitor3,Light3,O3',
  'Daze':'Inquisitor0,Summoner0,Witch0',
  'Daze Monster':'Summoner1,Witch2',
  'Death Knell':'Antipaladin1,Inquisitor2,Murder2,O2,Witch2',
  'Death Ward':'Alchemist4,Inquisitor4,Murder4,O4,Souls4,Witch4',
  'Deathwatch':'Ancestors1,O1,Souls1',
  'Deep Slumber':'Witch3',
  'Deeper Darkness':'Antipaladin3,Inquisitor3,Loss3,Night3,O3,Witch3',// Witch Shadow
  'Delay Poison':'Alchemist2,Inquisitor2,O2,Witch2',
  'Demand':'Leadership8,Lust8,Martyr8,Witch8',
  'Desecrate':'Antipaladin2,Inquisitor2,O2',
  'Destruction':'Ancestors7,Murder7,O7,Souls7,Undead7,Witch8',
  'Detect Chaos':'Inquisitor1,O1',
  'Detect Evil':'Inquisitor1,O1',
  'Detect Good':'Inquisitor1,O1',
  'Detect Law':'Inquisitor1,O1',
  'Detect Magic':'Inquisitor0,O0,Summoner0,Witch0',
  'Detect Poison':'Antipaladin1,Inquisitor0,O0,Witch0',
  'Detect Secret Doors':'Alchemist1,Witch1',
  'Detect Scrying':'Inquisitor4,Witch4',
  'Detect Thoughts':'Alchemist2,Inquisitor2,Thought2,Summoner2,Witch2',
  'Detect Undead':'Alchemist1,Inquisitor1,O1,Witch1', // Witch Plague
  'Dictum':'"Archon Law7","Devil Law7",Inevitable7,Inquisitor6,O7',
  'Dimension Door':'Summoner3,Trade4,Witch4',
  'Dimensional Anchor':'Inquisitor3,O4,Summoner3,Wards4',
  'Dimensional Lock':'O8,Summoner6',
  'Discern Lies':'Alchemist4,Inquisitor4,Leadership4,Martyr4,O4,Witch4',
  'Discern Location':'O8,Summoner6,Witch8',
  'Disguise Self':'Alchemist1,Antipaladin1,Deception1,Inquisitor1,Thievery1',
  'Disintegrate':'Ash7,Rage7',
  'Dismissal':'Inquisitor4,O4,Summoner4',
  'Dispel Chaos':'"Archon Law5","Devil Law5",Inquisitor5,O5',
  'Dispel Evil':'Agathion5,"Archon Good5","Azata Good5",Inquisitor5,O5',
  'Dispel Good':
    'Antipaladin4,Daemon5,"Demon Evil5","Devil Evil5",Inquisitor5,O5',
  'Dispel Law':
    'Antipaladin4,"Azata Chaos5","Demon Chaos5",Inquisitor5,O5,Protean5',
  'Dispel Magic':'Antipaladin3,Arcane3,Divine3,Inquisitor3,O3,Summoner3,Witch3',
  'Displacement':'Alchemist3,Protean3,Summoner3',
  'Disrupt Undead':'Inquisitor0',
  'Disrupting Weapon':'Inquisitor5,O5',
  'Divination':'Inquisitor4,Memory4,O4,Thought4,Witch4',
  'Divine Favor':
    '"Archon Good1","Archon Law1",Inquisitor1,Martyr1,O1,Witch1', // Witch Strength
  'Divine Power':'Blood4,Inquisitor4,O4,Tactics4,Witch4', // Witch Strength
  'Dominate Animal':'Witch3', // Witch Animals
  'Dominate Monster':'Love9,Lust9,Summoner6,Witch9',
  'Dominate Person':'Witch5',
  'Doom':'Antipaladin1,"Demon Chaos1","Demon Evil1",Inquisitor1,O1',
  'Dream':'Alchemist5,O5,Witch5', // Witch Wisdom; Rage Prophet
  "Eagle's Splendor":'Alchemist2,Antipaladin2,O2,Summoner2',
  'Earthquake':'Catastrophe8,Caves8,O8,Rage8',
  'Elemental Body I':'Alchemist4',
  'Elemental Body II':'Alchemist5',
  'Elemental Body III':'Alchemist6,Witch6', // Witch Water
  'Elemental Body IV':
    'Caves7,Cloud7,Metal7,Oceans7,Smoke7,Wind7,Witch7', // Witch Water
  'Elemental Swarm':'Caves9,Metal9,Smoke9,Witch9',
  'Endure Elements':'Alchemist1,Day1,O1,Summoner1,Witch1', // Witch Endurance
  'Energy Drain':'Loss9,O9,Undead9,Witch9', // Witch Plague
  'Enervation':'Loss5,Undead4,Witch4',
  'Enlarge Person':
    'Alchemist1,Ferocity1,Growth1,O1,Summoner1,Witch1', // Oracle Battle
  'Entangle':'Decay1',
  'Enthrall':'Inquisitor2,Leadership2,Love2,O2,Revolution2,Witch2',
  'Entropic Shield':'O1',
  'Ethereal Jaunt':'O7,Summoner5,Thievery7,Witch7', // Witch Agility
  'Etherealness':'O9',
  'Expeditious Retreat':
    'Alchemist1,"Azata Chaos1","Azata Good1",Exploration1,Inquisitor1,Summoner1',
  'Explosive Runes':'Language4',
  'Eyebite':'Alchemist6,Curse6,Witch6',
  'Fabricate':'Construct5',
  'Faerie Fire':'Light1',
  'False Life':'Alchemist2,O2,Witch2', // Oracle Bones
  'False Vision':'Deception5,Thievery5',
  'Fear':'Antipaladin4,Inquisitor4,O4,Witch4', // Oracle Bones
  'Feather Fall':'Feather2,Summoner1',
  'Feeblemind':'Witch5',
  'Find The Path':'Exploration6,Inquisitor6,O6,Thought6,Trade6,Witch6',
  'Find Traps':'Inquisitor2,O2,Witch2',
  'Fire Seeds':'Ash6,Day6,Light6,O6,Smoke6', // Oracle Flame
  'Fire Shield':'Alchemist4,Ash5,Day4,Light4,Smoke5,Summoner3',
  'Fire Storm':'O8,Witch8', // Witch Elements
  'Fireball':'Ash3,O3,Witch3', // Oracle Flame; Witch Elements
  'Flame Strike':'Day5,Inquisitor5,Light5,O5,Witch5', // Witch Elements
  'Flaming Sphere':'Witch2', // Witch Elements
  'Floating Disk':'Trade1',
  'Flesh To Stone':'Witch6',
  'Fly':
    'Alchemist3,"Azata Chaos3","Azata Good3",Exploration3,Feather3,Summoner3,Trade3,Witch3',
  'Fog Cloud':'Ice2,O2,Seasons2,Storms2,Witch2', // Oracle Battle
  'Forbiddance':'Inquisitor6,O6',
  'Foresight':'Memory9,Thought9,Witch9',
  'Form Of The Dragon I':'Alchemist6,Witch6', // Witch Transformation
  'Form Of The Dragon II':'Witch7', // Witch Transformation
  'Form Of The Dragon III':'Witch8', // Witch Transformation
  "Fox's Cunning":'Alchemist2,Summoner2',
  'Freedom':'Freedom9,Revolution9',
  'Freedom Of Movement':
    'Alchemist4,Curse4,Fate4,Freedom4,Inquisitor4,O4,Revolution4,Witch4', // Witch Agility
  'Freezing Sphere':'Ice7,Witch6', // Witch Elements
  'Gaseous Form':'Alchemist3,Cloud3,Wind3',
  'Gate':'Heroism9,Honor9,O9,Trade9',
  'Geas/Quest':'Ancestors6,Honor6,Inquisitor5,Love6,Lust6,O6,Witch6',
  'Gentle Repose':'Ancestors2,O2,Souls2,Witch2',
  'Ghost Sound':'O0', // Oracle Haunted
  'Ghoul Touch':'Undead2',
  'Giant Form I':'Alchemist6,Witch7', // Witch Strength
  'Giant Form II':'Witch8', // Witch Strength
  'Giant Vermin':'O4,Witch5', // Witch Plague
  'Glitterdust':'Summoner2,Witch2',
  'Globe Of Invulnerability':'Witch6', // Witch Wisdom
  'Glyph Of Warding':'Home3,Inquisitor3,O3,Wards3,Witch3',
  'Goodberry':'Seasons1',
  'Grasping Hand':'Ferocity7,Resolve7',
  'Grease':'Summoner1',
  'Greater Arcane Sight':'Witch7',
  'Greater Command':'Inevitable5,Inquisitor5,Leadership5,Martyr5,O5,Tactics5',
  'Greater Dispel Magic':'Freedom6,Inquisitor6,O6,Summoner5,Witch6',
  'Greater Glyph Of Warding':'Inquisitor6,Language6,O6',
  'Greater Heroism':'Heroism6,Summoner5,Witch6',
  'Greater Invisibility':'Alchemist4,Antipaladin4,Inquisitor4,Summoner3',
  'Greater Magic Fang':'Summoner3',
  'Greater Magic Weapon':'Antipaladin3,Inquisitor3,O4,Witch3', // Witch Strength
  'Greater Planar Ally':'O8,Tactics8',
  'Greater Planar Binding':'Summoner6',
  'Greater Prying Eyes':'Witch8',
  'Greater Restoration':'O7,Witch7', // Witch Endurance
  'Greater Scrying':'O7,Witch7',
  'Greater Shadow Conjuration':'Witch7', // Witch Shadow
  'Greater Shadow Evocation':'Loss8,Night8,Witch8', // Witch Shadow
  'Greater Spell Immunity':'O8',
  'Greater Teleport':'Exploration7,Summoner5,Trade7,Witch7',
  'Guards And Wards':'Home7,Wards6,Witch6',
  'Guidance':'Inquisitor0,O0,Summoner0,Witch0',
  'Gust Of Wind':'Catastrophe2,O2', // Oracle Wind
  'Hallow':'Inquisitor5,O5',
  'Hallucinatory Terrain':'Witch4', // Witch Trickery
  'Halt Undead':'Inquisitor3',
  'Harm':'Catastrophe6,Decay6,Inquisitor6,O6,Witch7',
  'Haste':'Alchemist3,Summoner2,Witch3', // Witch Agility
  'Heal':'Alchemist6,Inquisitor6,O6,Restoration6,Resurrection6,Witch7',
  'Heat Metal':'Light2,Metal2',
  'Helping Hand':'O3',
  "Heroes' Feast":'Family6,Home6,Inquisitor6,O6,Resolve6',
  'Heroism':'Alchemist3,Heroism3,Inquisitor3,Love4,Summoner3,Witch3',
  'Hide From Undead':'Inquisitor1,O1',
  'Hold Animal':'Fur2',
  'Hold Monster':'Inquisitor4,Summoner4,Witch5',
  'Hold Person':'Antipaladin2,Inquisitor2,O2,Witch2',
  'Holy Aura':'Agathion8,"Archon Good8","Azata Good8",Heroism8,Honor8,O8',
  'Holy Smite':'Agathion4,"Archon Good4","Azata Good4",Heroism4,Honor4,Inquisitor4,O4',
  'Holy Sword':'Heroism7,Honor7',
  'Holy Word':'Agathion7,"Archon Good7","Azata Good7",Inquisitor6,O7',
  'Horrid Wilting':'Ice8,O8,Oceans8,Witch8', // Oracle Bones
  'Hypnotic Pattern':'O2', // Oracle Heavens
  'Hypnotism':'Witch1',
  'Ice Storm':'Ice5,Oceans5,Seasons5,Witch4',
  'Identify':'Alchemist1,Divine1,O1,Summoner1,Witch1', // Oracle Lore
  'Imbue With Spell Ability':'Divine4,Family4,Home4,O4',
  'Implosion':'Catastrophe9,O9,Rage9',
  'Incendiary Cloud':'Ash8,O8,Smoke8,Summoner6', // Oracle Flame
  'Inflict Critical Wounds':'Catastrophe4,Inquisitor4,O4,Rage4,Witch5',
  'Inflict Light Wounds':'Antipaladin1,Inquisitor1,O1,Witch1',
  'Inflict Moderate Wounds':'Antipaladin3,Inquisitor2,O2,Witch2',
  'Inflict Serious Wounds':'Antipaladin4,Inquisitor3,O3,Witch4',
  'Insanity':'Insanity7,Love7,Lust7,Nightmare7,Witch7',
  'Insect Plague':'O5,Summoner4',
  'Instant Summons':'Language7,Wards7,Witch7',
  'Invisibility':
    'Alchemist2,Antipaladin2,Inquisitor2,Summoner2,Thievery2,Witch2', // Witch Deception
  'Invisibility Purge':'Inquisitor3,O3',
  'Iron Body':'Metal8,Witch8', // Witch Endurance
  'Irresistible Dance':'Witch8',
  'Jump':'Alchemist1,Summoner1,Witch1', // Witch Agility, Transformation
  'Keen Edge':'Inquisitor3,Murder3',
  'Knock':'Inquisitor2',
  'Legend Lore':'Inquisitor6,Memory7,O4,Thought7,Witch6', // Oracle Lore
  'Lesser Confusion':'Insanity1,Nightmare1,Protean1',
  'Lesser Geas':'Inquisitor4,Witch4',
  'Lesser Globe Of Invulnerability':'Witch4', // Witch Wisdom
  'Lesser Planar Ally':'O4',
  'Lesser Planar Binding':'Summoner4,Wards5',
  'Lesser Restoration':'Alchemist2,Inquisitor2,O2',
  'Levitate':'Alchemist2,O2,Summoner2,Witch2', // Oracle Haunted
  'Light':'Inquisitor0,O0,Summoner0,Witch0',
  'Lightning Bolt':'Witch3',
  'Limited Wish':'Construct7',
  'Locate Creature':'Exploration4,Summoner3,Witch4',
  'Locate Object':'Exploration2,Inquisitor3,O3,Thievery3,Trade2,Witch3',
  'Mage Armor':'Summoner1,Witch1',
  'Mage Hand':'O0,Summoner0', // Oracle Haunted
  "Mage's Disjunction":'Arcane9,Witch9', // Witch Wisdom
  "Mage's Faithful Hound":'Summoner4',
  'Magic Aura':'Arcane1',
  'Magic Circle Against Chaos':'Inquisitor3,O3,Summoner3',
  'Magic Circle Against Evil':'Inquisitor3,O3,Summoner3',
  'Magic Circle Against Good':'Antipaladin3,Inquisitor3,O3,Summoner3',
  'Magic Circle Against Law':'Antipaladin3,Inquisitor3,O3,Summoner3',
  'Magic Fang':'Fur1,Summoner1',
  'Magic Jar':'Alchemist5,Summoner4,Witch5',
  'Magic Mouth':'Arcane2,Summoner1',
  'Magic Stone':'Caves1,Metal1,O1',
  'Magic Vestment':
    'Inquisitor3,Martyr3,O3,Resolve3,Tactics3,Witch3', // Witch Wisdom
  'Magic Weapon':'Antipaladin1,Blood1,Inquisitor1,O1,Tactics1',
  'Major Image':'Witch3', // Witch Trickery
  'Major Creation':'Construct6,Summoner4,Toil6,Witch5',
  'Make Whole':'O2',
  'Mark Of Justice':'Inquisitor5,O5,Witch5',
  "Mass Bear's Endurance":'O6,Summoner4,Witch6', // Witch Endurance
  "Mass Bull's Strength":'Ferocity6,O6,Summoner4,Witch6', // Witch Strength
  "Mass Cat's Grace":'Summoner4,Witch6', // Witch Agility
  'Mass Charm Monster':'Summoner6,Witch8',
  'Mass Cure Critical Wounds':
    'Family8,Home8,O8,Restoration8,Resurrection8,Witch9',
  'Mass Cure Light Wounds':'Inquisitor5,O5,Witch6',
  'Mass Cure Moderate Wounds':'Inquisitor6,O6,Witch7',
  'Mass Cure Serious Wounds':'O7,Witch8',
  "Mass Eagle's Splendor":'O6,Summoner4',
  "Mass Fox's Cunning":'Summoner4',
  'Mass Enlarge Person':'Summoner3',
  'Mass Heal':'O9,Restoration9',
  'Mass Hold Person':'Witch7',
  'Mass Hold Monster':'Witch9',
  'Mass Inflict Critical Wounds':'O8,Witch9',
  'Mass Inflict Light Wounds':'Inquisitor5,O5,Witch6',
  'Mass Inflict Moderate Wounds':'Inquisitor6,O6,Witch7',
  'Mass Inflict Serious Wounds':'Blood7,O7,Witch8',
  'Mass Invisibility':
    'Deception8,Summoner5,Thievery8,Witch7', // Witch Deception
  "Mass Owl's Wisdom":'O6,Summoner4',
  'Mass Reduce Person':'Summoner3',
  'Mass Suggestion':'Witch6',
  'Maze':'Summoner6,Witch8',
  'Meld Into Stone':'O3',
  'Mending':'O0,Summoner0,Witch0',
  'Message':'Witch0',
  'Meteor Swarm':'O9,Witch9', // Oracle Heavens; Witch Elements
  'Mind Blank':'Defense8,Freedom8,Purity8,Revolution8,Thought8,Witch8',
  'Mind Fog':'Witch5',
  'Minor Creation':'Construct4,Summoner3,Toil4,Witch4',
  'Minor Image':'O2', // Oracle Haunted
  'Miracle':'Curse9,Divine9,Family9,Fate9,Home9,O9,Witch9', // Witch Endurance
  'Mirage Arcana':'Witch5', // Witch Trickery
  'Mirror Image':'Deception2,Witch2', // Witch Trickery
  'Misdirection':'Summoner2',
  'Mislead':'Alchemist6,Deception6,Fate6,Thievery6,Witch6', // Witch Trickery
  'Modify Memory':'Loss6,Memory6',
  'Moment Of Prescience':'Curse8,Fate8,Memory8,O8,Witch8', // Oracle Lore
  'Mount':'Summoner1,Witch1',
  'Neutralize Poison':'Alchemist4,Inquisitor4,O4,Restoration4,Witch4',
  'Nightmare':'Alchemist5,Insanity5,Night6,Nightmare5',
  'Nondetection':'Alchemist3,Antipaladin3,Deception3,Inquisitor3,Summoner3',
  'Obscure Object':'Inquisitor3,O3',
  'Obscuring Mist':'Cloud1,Ice1,Loss1,O1,Oceans1,Storms1,Witch1',
  'Open/Close':'Summoner0',
  "Order's Wrath":'"Archon Law4","Devil Law4",Inevitable4,Inquisitor4,O4',
  'Overland Flight':'Alchemist5,O5,Summoner4,Trade5,Witch5', // Oracle Heavens
  "Owl's Wisdom":'Alchemist2,O2,Summoner2,Witch2', // Witch Wisdom
  'Passwall':'Witch5', // Witch Deception
  'Phantasmal Killer':'Nightmare4,Witch4',
  'Phantom Steed':'Summoner2',
  'Phase Door':'Exploration8,Trade8,Witch7',
  'Planar Ally':'Agathion6,"Archon Good6","Archon Law6","Azata Chaos6","Azata Good6",O6',
  'Planar Binding':
    'Daemon6,"Demon Chaos6","Demon Evil6","Devil Evil6","Devil Law6",Inevitable6,Protean6,Summoner5',
  'Plane Shift':'Freedom5,O5,Summoner5,Witch7',
  'Plant Growth':'Growth3',
  'Plant Shape I':'Alchemist5',
  'Plant Shape II':'Alchemist6',
  'Poison':'Antipaladin4,Decay4,O4,Witch4',
  'Polar Ray':'Ice9',
  'Polymorph':'Alchemist5,Witch5', // Witch Agility
  'Polymorph Any Object':'Construct8',
  'Power Word Blind':'Loss7,Night7,Tactics7,Witch7',
  'Power Word Kill':'Blood9,Tactics9,Witch9',
  'Power Word Stun':'Blood8,Witch8',
  'Prayer':'"Archon Good3","Archon Law3",Inquisitor3,Leadership3,O3',
  'Prismatic Sphere':'Construct9,Day9,Defense9,Light9,Purity9,Toil9',
  'Prismatic Spray':'O7', // Oracle Heavens
  'Produce Flame':'Ash2',
  'Programmed Image':'Witch6', // Witch Deception
  'Project Image':'Deception7',
  'Protection From Arrows':'Alchemist2,Summoner2',
  'Protection From Chaos':'Inevitable1,Inquisitor1,O1,Purity1,Summoner1',
  'Protection From Energy':
    'Alchemist3,Defense3,Inquisitor3,O3,Summoner3,Witch3', // Witch Endurance
  'Protection From Evil':'Inquisitor1,O1,Purity1,Summoner1',
  'Protection From Good':'Antipaladin1,Inquisitor1,O1,Purity1,Summoner1',
  'Protection From Law':'Antipaladin1,Inquisitor1,O1,Purity1,Summoner1',
  'Protection From Spells':'Arcane8,Divine8,Summoner6,Witch8', // Witch Wisdom
  'Prying Eyes':'Witch5',
  'Purify Food And Drink':'O0',
  'Pyrotechnics':'Smoke2',
  'Rage':
    'Alchemist3,"Demon Chaos3","Demon Evil3",Ferocity3,Insanity3,Nightmare3,Rage3,Summoner3,Witch3',
  'Rainbow Pattern':'O4', // Oracle Heavens
  'Raise Dead':'Resurrection5,O5,Witch6',
  'Ray Of Enfeeblement':'Witch1',
  'Ray Of Exhaustion':'Witch3',
  'Read Magic':'Antipaladin1,Inquisitor0,O0,Summoner0,Witch0',
  'Reduce Person':'Alchemist1,Summoner1,Witch1',
  'Refuge':'Family7,Freedom7,O7,Revolution7,Witch9',
  'Regenerate':'O7,Restoration7,Witch7',
  'Reincarnate':'Witch5',
  'Remove Blindness/Deafness':'Alchemist3,O3,Purity3,Witch3',
  'Remove Curse':'Alchemist3,Freedom3,Inquisitor3,O3,Revolution3,Witch3',
  'Remove Disease':'Alchemist3,Inquisitor3,O3,Restoration2,Witch3',
  'Remove Fear':'Inquisitor1,O1,Revolution1',
  'Remove Paralysis':'Freedom2,Inquisitor2,O2',
  'Repel Metal Or Stone':'O8', // Oracle Stone
  'Repel Vermin':'O4',
  'Repel Wood':'Growth6',
  'Repulsion':'Inquisitor6,Leadership7,Martyr7,O7,Purity7,Summoner5',
  'Resist Energy':'Alchemist2,Inquisitor2,O2,Summoner2',
  'Resistance':'Inquisitor0,O0,Summoner0,Witch0',
  'Restoration':'Alchemist4,Inquisitor4,O4',
  'Resurrection':'Divine7,O7,Resurrection7,Witch8',
  'Reverse Gravity':'O7,Witch7', // Oracle Haunted, Witch Trickery
  'Righteous Might':
    'Ferocity5,Growth5,Heroism5,Honor5,Inquisitor5,O5,Resolve5,Witch5', // Witch Strength
  'Sanctuary':'Freedom1,Inquisitor1,O1',
  'Scare':'Antipaladin2,Witch2',
  'Scintillating Pattern':'Insanity8,Nightmare8,Witch8', // Witch Deception
  'Screen':'Witch8', // Witch Trickery
  'Scrying':'O5,Witch4',
  'Searing Light':'Honor3,Inquisitor3,O3',
  'Secret Chest':'Witch5',
  'Secret Page':'Wards2',
  'Secure Shelter':'Witch4',
  'See Invisibility':
    'Alchemist2,Inquisitor2,O2,Summoner2,Witch2', // Rage Prophet
  'Sending':'Alchemist5,Inquisitor4,O4,Summoner4',
  'Sepia Snake Sigil':'Witch3',
  'Sequester':'Summoner5',
  'Shades':'Night9,Witch9', // Witch Shadow
  'Shadow Conjuration':'Loss4,Night4,Witch4', // Witch Shadow
  'Shadow Evocation':'Witch5', // Witch Shadow
  'Shadow Walk':'Alchemist6,O6,Witch6', // Witch Shadow; Rage Prophet
  'Shambler':'Decay9,Growth9',
  'Shapechange':
    'Feather9,Fur9,Witch9', // Witch Agility, Strength, Transformation
  'Shatter':'O2',
  'Shield':'Alchemist1,Defense1,Summoner1',
  'Shield Of Faith':
    'Agathion1,Heroism1,Honor1,Inquisitor1,O1,Witch1', // Witch Wisdom
  'Shield Of Law':'"Archon Law8","Devil Law8",Inevitable8,O8',
  'Shield Other':'Home2,Inquisitor2,Martyr2,O2,Purity2',
  'Shocking Grasp':'Witch1', // Witch Elements
  'Shout':'Catastrophe5,Rage5',
  'Silence':'Antipaladin2,Inquisitor2,O2',
  'Silent Image':'Witch1', // Witch Shadow
  'Simulacrum':'Summoner5',
  'Slay Living':'Ancestors5,Antipaladin4,O5,Souls5,Undead5,Witch6',
  'Sleep':'Night1,Witch1',
  'Sleet Storm':'Storms4,Witch3',
  'Slow':'Summoner2',
  'Solid Fog':'Cloud4,Witch4',
  'Soul Bind':'O9,Witch9',
  'Sound Burst':'O2',
  'Speak With Animals':'Witch2', // Witch Animals
  'Speak With Dead':'Ancestors3,Inquisitor3,Memory3,O3,Witch3',
  'Speak With Plants':'O3', // Oracle Nature
  'Spectral Hand':'O2,Witch2', // Rage Prophet
  'Spell Immunity':
    'Alchemist4,Defense4,Ferocity4,Inquisitor4,O4,Purity4,Resolve4,Witch4', // Witch Endurance
  'Spell Resistance':
    'Alchemist5,Arcane5,Defense5,Inquisitor5,O5,Witch5',// Witch Endurance
  'Spell Turning':'Arcane7,Curse7,Fate7,Summoner5,Witch7', // Witch Wisdom
  'Spike Stones':'Caves4,Metal4',
  'Spider Climb':'Alchemist2,Summoner2',
  'Spiritual Weapon':'Blood2,Inquisitor2,O2',
  'Stabilize':'Inquisitor0,O0,Witch0',
  'Statue':'Alchemist6,O7,Toil8', // Oracle Stone
  'Status':'O2,Witch2',
  'Stinking Cloud':'Smoke3,Witch3',
  'Stone Shape':'Construct3,Metal3,O3,Toil3',
  'Stone Tell':'O6', // Oracle Nature
  'Stone To Flesh':'Witch6',
  'Stoneskin':'Alchemist4,Inquisitor4,O5,Summoner3', // Oracle Stone
  'Storm Of Vengeance':
    'Cloud9,Leadership9,Martyr9,O9,Seasons9,Storms9,Witch9',
  'Suggestion':'"Devil Evil3","Devil Law3",Love3,Lust3,Witch3',
  'Summon Monster I':'Antipaladin1,O1,Summoner1,Witch1',
  'Summon Monster II':'Antipaladin2,O2,Summoner2,Witch2',
  'Summon Monster III':'Antipaladin3,O3,Witch3',
  'Summon Monster IV':'Antipaladin4,O4,Summoner3,Witch4',
  'Summon Monster IX':
    'Agathion9,"Archon Good9","Archon Law9","Azata Chaos9","Azata Good9",Daemon9,"Demon Chaos9","Demon Evil9","Devil Evil9","Devil Law9",Inevitable9,O9,Protean9,Witch9',
  'Summon Monster V':'Night5,O5,Summoner4,Witch5',
  'Summon Monster VI':'O6,Witch6',
  'Summon Monster VII':'O7,Summoner5,Witch7',
  'Summon Monster VIII':'O8,Summoner6,Witch8',
  "Summon Nature's Ally I":'O1', // Oracle Nature
  "Summon Nature's Ally II":'O2', // Oracle Nature
  "Summon Nature's Ally III":'O3', // Oracle Nature
  "Summon Nature's Ally IV":
    'Feather4,Fur4,O4,Witch4', // Oracle Nature; Witch Animals
  "Summon Nature's Ally V":'O5', // Oracle Nature
  "Summon Nature's Ally VI":'O6', // Oracle Nature
  "Summon Nature's Ally VII":'O7', // Oracle Nature
  "Summon Nature's Ally VIII":'Feather8,Fur8,O8', // Oracle Nature
  "Summon Nature's Ally IX":'O9,Witch9', // Oracle Nature; Witch Animals
  'Summon Swarm':'Summoner2',
  'Sunbeam':'Day7,Light7',
  'Sunburst':'Day8,Light8,O8,Seasons8', // Oracle Heavens
  'Symbol Of Death':'Language8,O8,Wards8,Witch8',
  'Symbol Of Fear':'O6,Witch6',
  'Symbol Of Insanity':'O8,Witch8',
  'Symbol Of Pain':'O5,Witch5',
  'Symbol Of Persuasion':'O6,Revolution6,Witch6',
  'Symbol Of Sleep':'O5,Witch5',
  'Symbol Of Stunning':'O7,Witch7',
  'Symbol Of Weakness':'O7,Witch7',
  'Sympathy':'Summoner6,Witch8',
  'Telekinesis':'O5', // Oracle Haunted
  'Telepathic Bond':'Family5,Home5,Inquisitor5,Language5,Thought5,Witch5',
  'Teleport':'Exploration5,Summoner4,Witch5',
  'Teleport Object':'Witch7',
  'Teleportation Circle':'Language9,Summoner6,Wards9,Witch9',
  'Time Stop':
    'Deception9,O9,Thievery9,Witch9', // Oracle Lore; Witch Deception, Trickery
  'Tongues':'Alchemist3,Agathion3,Inquisitor2,Language3,O4,Witch3',
  'Touch Of Fatigue':'Witch0',
  'Touch Of Idiocy':'Insanity2,Lust2,Nightmare2,Witch2',
  'Transformation':'Alchemist6,Witch6',
  'Trap The Soul':'Souls9,Witch8',
  'True Resurrection':'O9,Resurrection9',
  'True Seeing':'Alchemist6,Inquisitor5,Memory5,O5,Summoner5,Witch6',
  'True Strike':'Alchemist1,Catastrophe1,Fate1,Inquisitor1,Rage1',
  'Undeath To Death':'Inquisitor6,O6',
  'Undetectable Alignment':'Alchemist2,Antipaladin2,Inquisitor2,O2',
  'Unhallow':'Inquisitor5,O5',
  'Unholy Aura':'Daemon8,"Demon Evil8","Devil Evil8",O8',
  'Unholy Blight':'Daemon4,"Demon Evil4","Devil Evil4",Inquisitor4,O4',
  'Unseen Servant':'O1,Summoner1,Witch1', // Rage Prophet
  'Vampiric Touch':'Antipaladin3,Blood3,Daemon3,Witch3',
  'Ventriloquism':'Summoner1,Witch1', // Witch Deception
  'Virtue':'Inquisitor0,O0',
  'Vision':'O7,Witch7', // Oracle Lore; Rage Prophet
  'Wail Of The Banshee':'Ancestors9,O9,Witch9', // Oracle Bones
  'Wall Of Fire':'Ash4,O4,Smoke4,Summoner3', // Oracle Battle, Flame
  'Wall Of Ice':'Summoner3,O4,Witch4', // Oracle Waves; Witch Elements
  'Wall Of Iron':'Metal6,Summoner5',
  'Wall Of Stone':'Caves5,Metal5,O5,Summoner4',
  'Wall Of Thorns':'Blood5,Decay5',
  'Water Breathing':'Alchemist3,Ice3,O3,Summoner3,Witch3', // Witch Water
  'Water Walk':'O3,Oceans3,Witch3',
  'Waves Of Exhaustion':'Ancestors8,Souls8,Toil7,Witch7',
  'Waves Of Fatigue':'Toil5,Witch5',
  'Web':'Witch2',
  'Weird':'Insanity9,Nightmare9',
  'Whirlwind':'Cloud8,O8,Storms8,Wind8', // Oracle Wind
  'Whispering Wind':'Inquisitor2,O2,Wind1', // Rage Prophet
  'Wind Walk':'Alchemist6,O6,Wind6',
  'Wind Wall':'Cloud2,O3,Summoner2,Wind2',
  'Wood Shape':'Construct2,Toil2',
  'Word Of Chaos':'"Azata Chaos7","Demon Chaos7",Inquisitor6,O7,Protean7',
  'Word Of Recall':'O6',
  'Zone Of Truth':'Honor2,Inquisitor2,O2,Witch2'
};
PFAPG.TRAITS = {
  // Already declared in Pathfinder
};
// N.B. Properties taken from www.d20pfsrd.com/classes/core-classes/fighter/
PFAPG.WEAPONS = {
  'Bardiche':
    'Level=Martial Category=Two-Handed Damage=d10 Threat=19 ' +
    'Properties=Reach,Axes,"Pole Arms"',
  'Battle Aspergillum':
    'Level=Simple Category=Light Damage=d6 Properties=Hammers',
  'Bayonet':
    'Level=Simple Category=Two-Handed Damage=d6 ' +
    'Properties=Close,"Light Blades"',
  'Bec De Corbin':
    'Level=Martial Category=Two-Handed Damage=d10 Crit=3 ' +
    'Properties=Reach,"Pole Arms"',
  'Bill':
    'Level=Martial Category=Two-Handed Damage=d8 Crit=3 ' +
    'Properties=Reach,"Pole Arms"',
  'Boar Spear':'Level=Simple Category=Two-Handed Damage=d8 Properties=Spears',
  'Boomerang':
    'Level=Exotic Category=Ranged Damage=d6 Range=30 Properties=Thrown',
  'Brass Knuckles':
    'Level=Unarmed Category=Unarmed Damage=d3 Properties=Monk,Close',
  'Cestus':
    'Level=Simple Category=Light Damage=d4 Threat=19 Properties=Monk,Close',
  'Chain Spear':
    'Level=Exotic Category=Two-Handed Damage=d6/d6 ' +
    'Properties=Double,Flails,Spears',
  'Chakram':
    'Level=Martial Category=Ranged Damage=d8 Range=30 ' +
    'Properties="Heavy Blades","Light Blades",Thrown',
  'Double Crossbow':
    'Level=Exotic Category=Ranged Damage=d8 Threat=19 Range=80 ' +
    'Properties=Projectile,Crossbows',
  'Falcata':
    'Level=Exotic Category=One-Handed Damage=d8 Threat=19 Crit=3 ' +
    'Properties="Heavy Blades"',
  'Glaive-Guisarme':
    'Level=Martial Category=Two-Handed Damage=d10 Crit=3 ' +
    'Properties=Reach,"Pole Arms"',
  'Khopesh':
    'Level=Exotic Category=One-Handed Damage=d8 Threat=19 ' +
    'Properties="Heavy Blades"',
  'Lucerne Hammer':
    'Level=Martial Category=Two-Handed Damage=d12 Properties=Reach,"Pole Arms"',
  'Mancatcher':
    'Level=Exotic Category=Two-Handed Damage=d2 Properties=Reach,"Pole Arms"',
  'Pilum':
    'Level=Martial Category=Ranged Damage=d8 Range=20 Properties=Thrown,Spears',
  'Sword Cane':
    'Level=Martial Category=One-Handed Damage=d6 Properties="Light Blades"',
  'Swordbreaker Dagger':
    'Level=Exotic Category=Light Damage=d4 Properties="Light Blades"',
  'Temple Sword':
    'Level=Exotic Category=One-Handed Damage=d8 Threat=19 ' +
    'Properties=Monk,"Heavy Blades"',
  'Wooden Stake':
    'Level=Simple Category=Light Damage=d4 Range=10 Properties=Close'
};
PFAPG.CLASSES = {
  'Alchemist':
    'HitDie=d8 Attack=3/4 SkillPoints=4 Fortitude=1/2 Reflex=1/2 Will=1/3 ' +
    'Features=' +
      '"1:Armor Proficiency (Light)",' +
      '"1:Weapon Proficiency (Simple Weapons; Bomb)",' +
      '"1:Alchemy","1:Bomb","1:Brew Potion","1:Mutagen",' +
      '"1:Throw Anything (Alchemist)",2:Discovery,"2:Poison Resistance",' +
      '"2:Poison Use","3:Swift Alchemy","6:Swift Poisoning",' +
      '"14:Persistent Mutagen","18:Instant Alchemy","20:Grand Discovery" ' +
    'Selectables=' +
      '"1:Acid Bomb:Discovery","8:Combine Extracts:Discovery",' +
      '"1:Concentrate Poison:Discovery","6:Concussive Bomb:Discovery",' +
      '"8:Delayed Bomb:Discovery",12:Dilution:Discovery,' +
      '"6:Dispelling Bomb:Discovery","16:Elixir Of Life:Discovery",' +
      '"1:Enhance Potion:Discovery","16:Eternal Potion:Discovery",' +
      '"1:Explosive Bomb:Discovery","1:Extend Potion:Discovery",' +
      '"8:Fast Bombs:Discovery:Discovery","1:Feral Mutagen:Discovery",' +
      '"1:Force Bomb:Discovery","8:Frost Bomb:Discovery",' +
      '"16:Grand Mutagen:Discovery","1:Greater Mutagen:Discovery",' +
      '"1:Infuse Mutagen:Discovery","16:Inferno Bomb:Discovery",' +
      '"1:Infusion:Discovery","12:Madness Bomb:Discovery",' +
      '"12:Poison Bomb:Discovery","1:Precise Bombs:Discovery",' +
      '"1:Shock Bomb:Discovery","1:Smoke Bomb:Discovery",' +
      '"10:Sticky Bomb:Discovery","1:Sticky Poison:Discovery",' +
      '"1:Stink Bomb:Discovery",' +
      '"20:Awakened Intellect:Grand Discovery",' +
      '"20:Eternal Youth:Grand Discovery",' +
      '"20:Fast Healing:Grand Discovery",' +
      '"20:Philosopher\'s Stone:Grand Discovery",' +
      '"20:Poison Touch:Grand Discovery",' +
      '"20:True Mutagen:Grand Discovery" ' +
    'SpellAbility=Intelligence ' +
    'SpellSlots=' +
      'Alchemist1:1=1;2=2;3=3;5=4;9=5,' +
      'Alchemist2:4=1;5=2;6=3;8=4;12=5,' +
      'Alchemist3:7=1;8=2;9=3;11=4;15=5,' +
      'Alchemist4:10=1;11=2;12=3;14=4;18=5,' +
      'Alchemist5:13=1;14=2;15=3;17=4;19=5,' +
      'Alchemist6:16=1;17=2;18=3;19=4;20=5 ' +
    'Skills=' +
      'Appraise,Craft,"Disable Device",Fly,Heal,"Knowledge (Arcana)",' +
      '"Knowledge (Nature)",Perception,Profession,"Sleight Of Hand",' +
      'Spellcraft,Survival,"Use Magic Device"',
  'Cavalier':
    'HitDie=d10 Attack=1 SkillPoints=4 Fortitude=1/2 Reflex=1/3 Will=1/3 ' +
    'Features=' +
      '"1:Armor Proficiency (Light; Medium; Heavy; Shield)",' +
      '"1:Weapon Proficiency (Simple Weapons; Martial Weapons)",' +
      '"1:Challenge","1:Mount","1:Order","1:Tactician",' +
      '"3:Cavalier\'s Charge","4:Expert Trainer",5:Banner,' +
      '"6:Bonus Feat (Cavalier)","9:Greater Tactician","11:Mighty Charge",' +
      '"12:Demanding Challenge","14:Greater Banner","17:Master Tactician",' +
      '"20:Supreme Charge",' +
      '"cavalierFeatures.Order Of The Cockatrice ? 2:Braggart",' +
      '"cavalierFeatures.Order Of The Cockatrice ? 8:Steal Glory",' +
      '"cavalierFeatures.Order Of The Cockatrice ? 15:Moment Of Triumph",' +
      '"cavalierFeatures.Order Of The Dragon ? 2:Aid Allies (Cavalier)",' +
      '"cavalierFeatures.Order Of The Dragon ? 8:Strategy",' +
      '"cavalierFeatures.Order Of The Dragon ? 15:Act As One",' +
      '"cavalierFeatures.Order Of The Lion ? 2:Lion\'s Call",' +
      '"cavalierFeatures.Order Of The Lion ? 8:For The King",' +
      '"cavalierFeatures.Order Of The Lion ? 15:Shield Of The Liege",' +
      '"cavalierFeatures.Order Of The Shield ? 2:Resolute",' +
      '"cavalierFeatures.Order Of The Shield ? 8:Stem The Tide",' +
      '"cavalierFeatures.Order Of The Shield ? 15:Protect The Meek",' +
      '"cavalierFeatures.Order Of The Star ? 2:Calling",' +
      '"cavalierFeatures.Order Of The Star ? 8:For The Faith",' +
      '"cavalierFeatures.Order Of The Star ? 15:Retribution",' +
      '"cavalierFeatures.Order Of The Sword ? 2:By My Honor",' +
      '"cavalierFeatures.Order Of The Sword ? 8:Mounted Mastery",' +
      '"cavalierFeatures.Order Of The Sword ? 15:Knight\'s Challenge" ' +
    'Selectables=' +
      '"1:Order Of The Cockatrice:Order","1:Order Of The Dragon:Order",' +
      '"1:Order Of The Lion:Order","1:Order Of The Shield:Order",' +
      '"1:Order Of The Star:Order","1:Order Of The Sword:Order" ' +
    'Skills=' +
      'Bluff,Climb,Craft,Diplomacy,"Handle Animal",Intimidate,Profession,' +
      'Ride,"Sense Motive",Swim',
  'Inquisitor':
    'HitDie=d8 Attack=3/4 SkillPoints=6 Fortitude=1/2 Reflex=1/3 Will=1/2 ' +
    'Features=' +
      '"1:Armor Proficiency (Light; Medium; Shield)",' +
      '"1:Weapon Proficiency (Simple Weapons; Hand Crossbow; Longbow; Repeating Crossbow; Shortbow)",' +
      '"1:Aligned Spells","1:Domain (Inquisitor)",1:Judgment,' +
      '"1:Monster Lore","1:Orisons","1:Stern Gaze","2:Cunning Initiative",' +
      '"2:Detect Alignment","2:Track","3:Solo Tactics",' +
      '"3:Teamwork Feat (Inquisitor)","5:Bane","5:Discern Lies",' +
      '"8:Second Judgment",11:Stalwart,"12:Greater Bane",' +
      '"14:Exploit Weakness","16:Third Judgment",17:Slayer,"20:True Judgment",'+
      '"' + QuilvynUtils.getAttrValueArray(Pathfinder.CLASSES.Cleric, 'Features').filter(x => x.includes('clericDomainFeatures')).map(x => x.replace(/clericDomainFeatures.(\w*)/, 'inquisitorFeatures.$1 Domain')).join('","') + '" ' +
    'Selectables=' +
      '"' + QuilvynUtils.getAttrValueArray(Pathfinder.CLASSES.Cleric, 'Selectables').filter(x => x.includes('Domain')).join('","') + '" ' +
    'CasterLevelDivine=levels.Inquisitor ' +
    'SpellAbility=Wisdom ' +
    'SpellSlots=' +
      'Inquisitor0:1=4;2=5;3=6,' +
      'Inquisitor1:1=1;2=2;3=3;5=4;9=5,' +
      'Inquisitor2:4=1;5=2;6=3;8=4;12=5,' +
      'Inquisitor3:7=1;8=2;9=3;11=4;15=5,' +
      'Inquisitor4:10=1;11=2;12=3;14=4;18=5,' +
      'Inquisitor5:13=1;14=2;15=3;17=4;19=5,' +
      'Inquisitor6:16=1;17=2;18=3;19=4;20=5 ' +
    'Skills=' +
      'Bluff,Climb,Craft,Diplomacy,Disguise,Heal,Intimidate,' +
      '"Knowledge (Arcana)","Knowledge (Dungeoneering)","Knowledge (Nature)",' +
      '"Knowledge (Planes)","Knowledge (Religion)",Perception,Profession,' +
      'Ride,"Sense Motive",Spellcraft,Stealth,Survival,Swim',

  'Oracle':
    'HitDie=d8 Attack=3/4 SkillPoints=4 Fortitude=1/3 Reflex=1/3 Will=1/2 ' +
    'Features=' +
      '"1:Armor Proficiency (Light; Medium; Shield)",' +
      '"1:Weapon Proficiency (Simple Weapons)",' +
      '1:Mystery,"1:Oracle\'s Curse",1:Orisons,1:Revelation,' +
      '"oracleFeatures.Battle Mystery ? 20:Final Revelation (Battle Mystery)",'+
      '"oracleFeatures.Bones Mystery ? 20:Final Revelation (Bones Mystery)",' +
      '"oracleFeatures.Flame Mystery ? 20:Final Revelation (Flame Mystery)",' +
      '"oracleFeatures.Heavens Mystery ? 20:Final Revelation (Heavens Mystery)",' +
      '"oracleFeatures.Life Mystery ? 20:Final Revelation (Life Mystery)",' +
      '"oracleFeatures.Lore Mystery ? 20:Final Revelation (Lore Mystery)",' +
      '"oracleFeatures.Nature Mystery ? 20:Final Revelation (Nature Mystery)",' +
      '"oracleFeatures.Stone Mystery ? 20:Final Revelation (Stone Mystery)",' +
      '"oracleFeatures.Waves Mystery ? 20:Final Revelation (Waves Mystery)",' +
      '"oracleFeatures.Wind Mystery ? 20:Final Revelation (Wind Mystery)" ' +
    'Selectables=' +
      '"1:Battle Mystery:Mystery","1:Bones Mystery:Mystery",' +
      '"1:Flame Mystery:Mystery","1:Heavens Mystery:Mystery",' +
      '"1:Life Mystery:Mystery","1:Lore Mystery:Mystery",' +
      '"1:Nature Mystery:Mystery","1:Stone Mystery:Mystery",' +
      '"1:Waves Mystery:Mystery","1:Wind Mystery:Mystery",' +
      '"1:Clouded Vision:Curse","1:Deaf:Curse","1:Haunted:Curse",' +
      '"1:Lame:Curse","1:Tongues:Curse","1:Wasting:Curse",' +
      '"oracleFeatures.Battle Mystery ? 1:Battlecry:Battle Revelation",' +
      '"oracleFeatures.Battle Mystery ? 1:Battlefield Clarity:Battle Revelation",' +
      '"oracleFeatures.Battle Mystery ? 11:Iron Skin:Battle Revelation",' +
      '"oracleFeatures.Battle Mystery ? 1:Maneuver Mastery:Battle Revelation",' +
      '"oracleFeatures.Battle Mystery ? 1:Resiliency (Oracle):Battle Revelation",' +
      '"oracleFeatures.Battle Mystery ? 1:Skill At Arms:Battle Revelation",' +
      '"oracleFeatures.Battle Mystery ? 1:Surprising Charge:Battle Revelation",' +
      '"oracleFeatures.Battle Mystery ? 1:War Sight:Battle Revelation",' +
      '"oracleFeatures.Battle Mystery ? 1:Weapon Mastery (Oracle):Battle Revelation",' +
      '"oracleFeatures.Bones Mystery ? 1:Armor Of Bones:Bones Revelation",' +
      '"oracleFeatures.Bones Mystery ? 1:Bleeding Wounds:Bones Revelation",' +
      '"oracleFeatures.Bones Mystery ? 1:Death\'s Touch:Bones Revelation",' +
      '"oracleFeatures.Bones Mystery ? 1:Near Death:Bones Revelation",' +
      '"oracleFeatures.Bones Mystery ? 1:Raise The Dead:Bones Revelation",' +
      '"oracleFeatures.Bones Mystery ? 1:Resist Life:Bones Revelation",' +
      '"oracleFeatures.Bones Mystery ? 7:Soul Siphon:Bones Revelation",' +
      '"oracleFeatures.Bones Mystery ? 11:Spirit Walk:Bones Revelation",' +
      '"oracleFeatures.Bones Mystery ? 1:Undead Servitude:Bones Revelation",' +
      '"oracleFeatures.Bones Mystery ? 1:Voice Of The Grave:Bones Revelation",'+
      '"oracleFeatures.Flame Mystery ? 1:Burning Magic:Flame Revelation",' +
      '"oracleFeatures.Flame Mystery && oracleFeatures.Lame == 0 ? 1:Cinder Dance:Flame Revelation",' +
      '"oracleFeatures.Flame Mystery ? 1:Fire Breath:Flame Revelation",' +
      '"oracleFeatures.Flame Mystery ? 11:Firestorm:Flame Revelation",' +
      '"oracleFeatures.Flame Mystery ? 7:Form Of Flame:Flame Revelation",' +
      '"oracleFeatures.Flame Mystery ? 1:Gaze Of Flames:Flame Revelation",' +
      '"oracleFeatures.Flame Mystery ? 1:Heat Aura:Flame Revelation",' +
      '"oracleFeatures.Flame Mystery ? 1:Molten Skin:Flame Revelation",' +
      '"oracleFeatures.Flame Mystery ? 1:Touch Of Flame:Flame Revelation",' +
      '"oracleFeatures.Flame Mystery ? 7:Wings Of Fire:Flame Revelation",' +
      '"oracleFeatures.Heavens Mystery ? 1:Awesome Display:Heavens Revelation",' +
      '"oracleFeatures.Heavens Mystery ? 1:Coat Of Many Stars:Heavens Revelation",' +
      '"oracleFeatures.Heavens Mystery ? 11:Dweller In Darkness:Heavens Revelation",' +
      '"oracleFeatures.Heavens Mystery ? 1:Guiding Star:Heavens Revelation",' +
      '"oracleFeatures.Heavens Mystery ? 1:Interstellar Void:Heavens Revelation",' +
      '"oracleFeatures.Heavens Mystery ? 1:Lure Of The Heavens:Heavens Revelation",' +
      '"oracleFeatures.Heavens Mystery ? 1:Mantle Of Moonlight:Heavens Revelation",' +
      '"oracleFeatures.Heavens Mystery ? 1:Moonlight Bridge:Heavens Revelation",' +
      '"oracleFeatures.Heavens Mystery ? 1:Spray Of Shooting Stars:Heavens Revelation",' +
      '"oracleFeatures.Heavens Mystery ? 7:Star Chart:Heavens Revelation",' +
      '"oracleFeatures.Life Mystery ? 1:Channel:Life Revelation",' +
      '"oracleFeatures.Life Mystery ? 1:Delay Affliction:Life Revelation",' +
      '"oracleFeatures.Life Mystery ? 1:Energy Body:Life Revelation",' +
      '"oracleFeatures.Life Mystery ? 1:Enhanced Cures:Life Revelation",' +
      '"oracleFeatures.Life Mystery ? 1:Healing Hands:Life Revelation",' +
      '"oracleFeatures.Life Mystery ? 1:Life Link (Oracle):Life Revelation",' +
      '"oracleFeatures.Life Mystery ? 11:Lifesense:Life Revelation",' +
      '"oracleFeatures.Life Mystery ? 1:Safe Curing:Life Revelation",' +
      '"oracleFeatures.Life Mystery ? 1:Spirit Boost:Life Revelation",' +
      '"oracleFeatures.Lore Mystery ? 11:Arcane Archivist (Oracle):Lore Revelation",' +
      '"oracleFeatures.Lore Mystery ? 1:Automatic Writing:Lore Revelation",' +
      '"oracleFeatures.Lore Mystery ? 1:Brain Drain:Lore Revelation",' +
      '"oracleFeatures.Lore Mystery ? 1:Focused Trance:Lore Revelation",' +
      '"oracleFeatures.Lore Mystery ? 1:Lore Keeper (Oracle):Lore Revelation",' +
      '"oracleFeatures.Lore Mystery ? 7:Mental Acuity:Lore Revelation",' +
      '"oracleFeatures.Lore Mystery ? 1:Sidestep Secret:Lore Revelation",' +
      '"oracleFeatures.Lore Mystery ? 11:Spontaneous Symbology:Lore Revelation",' +
      '"oracleFeatures.Lore Mystery ? 1:Think On It:Lore Revelation",' +
      '"oracleFeatures.Lore Mystery ? 1:Whirlwind Lesson:Lore Revelation",' +
      '"oracleFeatures.Nature Mystery ? 1:Bonded Mount:Nature Revelation",' +
      '"oracleFeatures.Nature Mystery ? 1:Erosion Touch:Nature Revelation",' +
      '"oracleFeatures.Nature Mystery ? 1:Friend To The Animals:Nature Revelation",' +
      '"oracleFeatures.Nature Mystery ? 7:Life Leach:Nature Revelation",' +
      '"oracleFeatures.Nature Mystery ? 1:Natural Divination:Nature Revelation",' +
      '"oracleFeatures.Nature Mystery ? 1:Nature\'s Whispers:Nature Revelation",' +
      '"oracleFeatures.Nature Mystery ? 1:Speak With Animals (Oracle):Nature Revelation",' +
      '"oracleFeatures.Nature Mystery ? 1:Spirit Of Nature:Nature Revelation",' +
      '"oracleFeatures.Nature Mystery ? 1:Transcendental Bond:Nature Revelation",' +
      '"oracleFeatures.Nature Mystery ? 1:Undo Artifice:Nature Revelation",' +
      '"oracleFeatures.Stone Mystery ? 1:Acid Skin:Stone Revelation",' +
      '"oracleFeatures.Stone Mystery ? 1:Clobbering Strike:Stone Revelation",' +
      '"oracleFeatures.Stone Mystery ? 1:Crystal Sight:Stone Revelation",' +
      '"oracleFeatures.Stone Mystery ? 7:Earth Glide:Stone Revelation",' +
      '"oracleFeatures.Stone Mystery ? 1:Mighty Pebble:Stone Revelation",' +
      '"oracleFeatures.Stone Mystery ? 1:Rock Throwing:Stone Revelation",' +
      '"oracleFeatures.Stone Mystery ? 1:Shard Explosion:Stone Revelation",' +
      '"oracleFeatures.Stone Mystery ? 7:Steelbreaker Skin:Stone Revelation",' +
      '"oracleFeatures.Stone Mystery ? 1:Stone Stability:Stone Revelation",' +
      '"oracleFeatures.Stone Mystery ? 1:Touch Of Acid:Stone Revelation",' +
      '"oracleFeatures.Waves Mystery ? 1:Blizzard:Waves Revelation",' +
      '"oracleFeatures.Waves Mystery ? 1:Fluid Nature:Waves Revelation",' +
      '"oracleFeatures.Waves Mystery ? 1:Fluid Travel:Waves Revelation",' +
      '"oracleFeatures.Waves Mystery ? 1:Freezing Spells:Waves Revelation",' +
      '"oracleFeatures.Waves Mystery ? 1:Ice Armor:Waves Revelation",' +
      '"oracleFeatures.Waves Mystery ? 1:Icy Skin:Waves Revelation",' +
      '"oracleFeatures.Waves Mystery ? 7:Punitive Transformation:Waves Revelation",' +
      '"oracleFeatures.Waves Mystery ? 7:Water Form:Waves Revelation",' +
      '"oracleFeatures.Waves Mystery ? 1:Water Sight:Waves Revelation",' +
      '"oracleFeatures.Waves Mystery ? 1:Wintry Touch:Waves Revelation",' +
      '"oracleFeatures.Wind Mystery ? 1:Air Barrier:Wind Revelation",' +
      '"oracleFeatures.Wind Mystery ? 7:Gaseous Form:Wind Revelation",' +
      '"oracleFeatures.Wind Mystery ? 3:Invisibility:Wind Revelation",' +
      '"oracleFeatures.Wind Mystery ? 1:Lightning Breath:Wind Revelation",' +
      '"oracleFeatures.Wind Mystery ? 1:Spark Skin:Wind Revelation",' +
      '"oracleFeatures.Wind Mystery ? 7:Thunderburst:Wind Revelation",' +
      '"oracleFeatures.Wind Mystery ? 1:Touch Of Electricity:Wind Revelation",' +
      '"oracleFeatures.Wind Mystery ? 1:Vortex Spells:Wind Revelation",' +
      '"oracleFeatures.Wind Mystery ? 1:Wind Sight:Wind Revelation",' +
      '"oracleFeatures.Wind Mystery ? 7:Wings Of Air:Wind Revelation",' +
      // Need to list Combat Healer here since it's available via two Mysteries
      '"7:Combat Healer:Battle Revelation,Life Revelation" ' +
    'CasterLevelDivine=levels.Oracle ' +
    'SpellAbility=Charisma ' +
    'SpellSlots=' +
      'O0:1=4;2=5;4=6;6=7;8=8;10=9,' +
      'O1:1=3;2=4;3=5;4=6,' +
      'O2:4=3;5=4;6=5;7=6,' +
      'O3:6=3;7=4;8=5;9=6,' +
      'O4:8=3;9=4;10=5;11=6,' +
      'O5:10=3;11=4;12=5;13=6,' +
      'O6:12=3;13=4;14=5;15=6,' +
      'O7:14=3;15=4;16=6;17=6,' +
      'O8:16=3;17=4;18=5;19=6,' +
      'O9:18=3;19=4;20=6 ' +
    'Skills=' +
      'Craft,Diplomacy,Heal,"Knowledge (History)","Knowledge (Planes)",' +
      '"Knowledge (Religion)",Profession,"Sense Motive",Spellcraft',
  'Summoner':
    'HitDie=d8 Attack=3/4 SkillPoints=2 Fortitude=1/3 Reflex=1/3 Will=1/2 ' +
    'Features=' +
      '"1:Armor Proficiency (Light)",' +
      '"1:Weapon Proficiency (Simple Weapons)",' +
      '"1:Cantrips","1:Eidolon","1:Evolution Pool","1:Life Link (Summoner)",' +
      '"1:Simple Somatics","1:Summon Monster","2:Bond Senses",' +
      '"4:Shield Ally (Summoner)","6:Maker\'s Call","8:Transposition",' +
      '"10:Aspect","12:Greater Shield Ally","14:Life Bond","16:Merge Forms",' +
      '"18:Greater Aspect","20:Twin Eidolon" ' +
    'Selectables=' +
      '"1:Small Eidolon:Evolution:0",' +
      '"1:Bite Evolution:Evolution",' +
      '"features.Limbs (Arms) Evolution || features.Limbs (Legs) Evolution ? 1:Claws Evolution:Evolution",' +
      '"1:Climb Evolution:Evolution",' +
      '"1:Gills Evolution:Evolution",' +
      '"1:Improved Damage Evolution:Evolution",' +
      '"1:Improved Natural Armor Evolution:Evolution",' +
      '"1:Magic Attacks Evolution:Evolution",' +
      '"animalCompanion.Quadruped Eidolon || animalCompanion.Serpentine Eidolon ? 1:Mount Evolution:Evolution",' +
      '"features.Limbs (Arms) Evolution ? 1:Pincers Evolution:Evolution",' +
      '"animalCompanion.Quadruped Eidolon ? 1:Pounce Evolution:Evolution",' +
      '"1:Pull Evolution:Evolution",' +
      '"1:Push Evolution:Evolution",' +
      '"1:Reach Evolution:Evolution",' +
      '"1:Resistance Evolution:Evolution",' +
      '"1:Scent Evolution:Evolution",' +
      '"1:Skilled Evolution:Evolution",' +
      '"features.Limbs (Arms) Evolution ? 1:Slam Evolution:Evolution",' +
      '"features.Tail Evolution ? 1:Sting Evolution:Evolution",' +
      '"1:Swim Evolution:Evolution",' +
      '"1:Tail Evolution:Evolution",' +
      '"features.Tail Evolution ? 1:Tail Slap Evolution:Evolution",' +
      '"1:Tentacle Evolution:Evolution",' +
      '"features.Flight Evolution ? 1:Wing Buffet Evolution:Evolution",' +
      '"1:Ability Increase Evolution:Evolution:2",' +
      '"animalCompanion.Serpentine Eidolon ? 1:Constrict Evolution:Evolution:2",' +
      '"5:Energy Attacks Evolution:Evolution:2",' +
      '"5:Flight Evolution:Evolution:2",' +
      '"1:Gore Evolution:Evolution:2",' +
      '"1:Grab Evolution:Evolution:2",' +
      '"7:Immunity Evolution:Evolution:2",' +
      '"1:Limbs (Arms) Evolution:Evolution:2",' +
      '"1:Limbs (Legs) Evolution:Evolution:2",' +
      '"7:Poison Evolution:Evolution:2",' +
      '"4:Rake Evolution:Evolution:2",' +
      '"6:Rend Evolution:Evolution:2",' +
      '"animalCompanion.Biped Eidolon || animalCompanion.Quadruped Eidolon ? 1:Trample Evolution:Evolution:2",' +
      '"7:Tremorsense Evolution:Evolution:2",' +
      '"features.Bite Evolution ? 1:Trip Evolution:Evolution:2",' +
      '"1:Weapon Training Evolution:Evolution:2",' +
      '"9:Blindsense Evolution:Evolution:3",' +
      '"9:Burrow Evolution:Evolution:3",' +
      '"9:Damage Reduction Evolution:Evolution:3",' +
      '"11:Frightful Presence Evolution:Evolution:3",' +
      '"features.Grab Evolution ? 9:Swallow Whole Evolution:Evolution:3",' +
      '"features.Climb Evolution ? 7:Web Evolution:Evolution:3",' +
      '"features.Blindsense Evolution ? 11:Blindsight Evolution:Evolution:4",' +
      '"9:Breath Weapon Evolution:Evolution:4",' +
      '"11:Fast Healing Evolution:Evolution:4",' +
      '"8:Large Evolution:Evolution:4",' +
      '"9:Spell Resistance Evolution:Evolution:4" ' +
    'CasterLevelArcane=levels.Summoner ' +
    'SpellAbility=Charisma ' +
    'SpellSlots=' +
      'Summoner0:1=4;2=5;3=6,' +
      'Summoner1:1=1;2=2;3=3;5=4;9=5,' +
      'Summoner2:4=1;5=2;6=3;8=4;12=5,' +
      'Summoner3:7=1;8=2;9=3;11=4;15=5,' +
      'Summoner4:10=1;11=2;12=3;14=4;18=5,' +
      'Summoner5:13=1;14=2;15=3;17=4;19=5,' +
      'Summoner6:16=1;17=2;18=3;19=4;20=5 ' +
    'Skills=' +
      'Craft,Fly,"Handle Animal",Knowledge,Linguistics,Profession,Ride,' +
      'Spellcraft,"Use Magic Device"',
  'Witch':
    'HitDie=d6 Attack=1/2 SkillPoints=2 Fortitude=1/3 Reflex=1/3 Will=1/2 ' +
    'Features=' +
      '"1:Weapon Proficiency (Simple Weapons)",' +
      '"1:Cantrips","1:Hex","1:Patron","1:Witch\'s Familiar" ' +
    'Selectables=' +
      '"1:Agility Patron:Patron","1:Animals Patron:Patron",' +
      '"1:Deception Patron:Patron","1:Elements Patron:Patron",' +
      '"1:Endurance Patron:Patron","1:Plague Patron:Patron",' +
      '"1:Shadow Patron:Patron","1:Strength Patron:Patron",' +
      '"1:Transformation Patron:Patron","1:Trickery Patron:Patron",' +
      '"1:Water Patron:Patron","1:Wisdom Patron:Patron",' +
      '"1:Blight Hex:Hex",' +
      '"1:Cackle Hex:Hex",' +
      '"1:Cauldron Hex:Hex",' +
      '"1:Charm Hex:Hex",' +
      '"1:Coven Hex:Hex",' +
      '"1:Disguise Hex:Hex",' +
      '"1:Evil Eye Hex:Hex",' +
      '"1:Flight Hex:Hex",' +
      '"1:Fortune Hex:Hex",' +
      '"1:Healing Hex:Hex",' +
      '"1:Misfortune Hex:Hex",' +
      '"1:Slumber Hex:Hex",' +
      '"1:Tongues Hex:Hex",' +
      '"1:Ward Hex:Hex",' +
      '"10:Agony Hex:Hex",' +
      '"10:Hag\'s Eye Hex:Hex",' +
      '"10:Major Healing Hex:Hex",' +
      '"10:Nightmares Hex:Hex",' +
      '"10:Retribution Hex:Hex",' +
      '"10:Vision Hex:Hex",' +
      '"10:Waxen Image Hex:Hex",' +
      '"10:Weather Control Hex:Hex",' +
      '"18:Death Curse Hex:Hex",' +
      '"18:Eternal Slumber Hex:Hex",' +
      '"18:Forced Reincarnation Hex:Hex",' +
      '"18:Life Giver Hex:Hex",' +
      '"18:Natural Disaster Hex:Hex" ' +
    'CasterLevelArcane=levels.Witch ' +
    'SpellAbility=Intelligence ' +
    'SpellSlots=' +
      'Witch0:1=3;2=4,' +
      'Witch1:1=1;2=2;4=3;7=4,' +
      'Witch2:3=1;4=2;6=3;9=4,' +
      'Witch3:5=1;6=2;8=3;11=4,' +
      'Witch4:7=1;8=2;10=3;13=4,' +
      'Witch5:9=1;10=2;12=3;15=4,' +
      'Witch6:11=1;12=2;14=3;17=4,' +
      'Witch7:13=1;14=2;16=3;19=4,' +
      'Witch8:15=1;16=2;18=3;20=4,' +
      'Witch9:17=1;18=2;19=3;20=4 ' +
    'Skills=' +
      'Craft,Fly,Heal,Intimidate,"Knowledge (Arcana)","Knowledge (History)",' +
      '"Knowledge (Nature)","Knowledge (Planes)",Profession,Spellcraft,' +
      '"Use Magic Device"',
  'Barbarian':
    'Features=' +
      '"barbarianFeatures.Breaker ? 1:Destructive",' +
      '"barbarianFeatures.Breaker ? 3:Battle Scavenger",' +
      '"barbarianFeatures.Brutal Pugilist ? 2:Savage Grapple",' +
      '"barbarianFeatures.Brutal Pugilist ? 3:Pit Fighter",' +
      '"barbarianFeatures.Brutal Pugilist ? 5:Improved Savage Grapple",' +
      '"barbarianFeatures.Drunken Brute ? 1:Raging Drunk",' +
      '"barbarianFeatures.Elemental Kin ? 3:Elemental Fury",' +
      '"barbarianFeatures.Hurler ? 1:Skilled Thrower",' +
      '"barbarianFeatures.Invulnerable Rager ? 1:Invulnerability",' +
      '"barbarianFeatures.Invulnerable Rager ? 3:Extreme Endurance",' +
      '"barbarianFeatures.Mounted Fury ? 1:Fast Rider",' +
      '"barbarianFeatures.Mounted Fury ? 5:Bestial Mount",' +
      '"barbarianFeatures.Savage Barbarian ? 3:Naked Courage",' +
      '"barbarianFeatures.Savage Barbarian ? 7:Natural Toughness",' +
      '"barbarianFeatures.Superstitious ? 3:Sixth Sense",' +
      '"barbarianFeatures.Superstitious ? 7:Keen Senses (Barbarian)" ' +
    'Selectables=' +
      '"barbarianFeatures.Lesser Beast Totem ? 6:Beast Totem",' +
      '"barbarianFeatures.Beast Totem ? 10:Greater Beast Totem",' +
      '"2:Lesser Beast Totem",' +
      '"6:Boasting Taunt",' +
      '"2:Brawler",' +
      '"barbarianFeatures.Brawler ? 2:Greater Brawler",' +
      '"barbarianFeatures.Lesser Chaos Totem ? 6:Chaos Totem",' +
      '"barbarianFeatures.Chaos Totem ? 10:Greater Chaos Totem",' +
      '"2:Lesser Chaos Totem",' +
      '"12:Come And Get Me",' +
      '"barbarianFeatures.Superstition ? 8:Disruptive",' +
      '"barbarianFeatures.Lesser Elemental Rage ? 8:Elemental Rage",' +
      '"barbarianFeatures.Elemental Rage ? 12:Greater Elemental Rage",' +
      '"4:Lesser Elemental Rage",' +
      '"barbarianFeatures.Greater Energy Resistance ? ' +
        '12:Energy Absorption (Barbarian)",' +
      '"barbarianFeatures.Energy Absorption (Barbarian) ? 16:Energy Eruption",' +
      '"2:Energy Resistance",' +
      '"barbarianFeatures.Energy Resistance ? 8:Greater Energy Resistance",' +
      '"2:Ferocious Mount",' +
      '"barbarianFeatures.Ferocious Mount ? 8:Greater Ferocious Mount",' +
      '"barbarianFeatures.Ferocious Mount ? 8:Ferocious Trample",' +
      '"barbarianFeatures.Ferocious Trample ? 12:Greater Ferocious Trample",' +
      '"barbarianFeatures.Lesser Fiend Totem ? 6:Fiend Totem",' +
      '"barbarianFeatures.Fiend Totem ? 10:Greater Fiend Totem",' +
      '"2:Lesser Fiend Totem",' +
      '"10:Flesh Wound",' +
      '"2:Good For What Ails You",' +
      '"6:Ground Breaker",' +
      '"6:Guarded Life",' +
      '"barbarianFeatures.Lesser Hurling ? 8:Hurling",' +
      '"barbarianFeatures.Hurling ? 12:Greater Hurling",' +
      '"2:Lesser Hurling",' +
      '"barbarianFeatures.Lesser Hurling ? 8:Hurling Charge",' +
      '"barbarianFeatures.Reckless Abandon ? 2:Inspire Ferocity",' +
      '2:Knockdown,' +
      '"2:Liquid Courage",' +
      '"2:Overbearing Advance",' +
      '"barbarianFeatures.Overbearing Advance ? 6:Overbearing Onslaught",' +
      '"2:Reckless Abandon",' +
      '"2:Roaring Drunk",' +
      '2:Smasher,' +
      '"barbarianFeatures.Disruptive ? 12:Spellbreaker",' +
      '"barbarianFeatures.Ferocious Mount ? 6:Spirit Steed",' +
      '"barbarianFeatures.Lesser Spirit Totem ? 6:Spirit Totem",' +
      '"barbarianFeatures.Spirit Totem ? 10:Greater Spirit Totem",' +
      '"2:Lesser Spirit Totem",' +
      '"2:Staggering Drunk",' +
      '"barbarianFeatures.Superstition ? 2:Witch Hunter",' +
      '"1:Breaker:Archetype",' +
      '"1:Brutal Pugilist:Archetype",' +
      '"1:Core Barbarian:Archetype",' +
      '"1:Drunken Brute:Archetype",' +
      '"1:Elemental Kin:Archetype",' +
      '"1:Hurler:Archetype",' +
      '"1:Invulnerable Rager:Archetype",' +
      '"1:Mounted Fury:Archetype",' +
      '"1:Savage Barbarian:Archetype",' +
      '"1:Superstitious:Archetype",' +
      '"1:Totem Warrior:Archetype"',
  'Bard':
    'Features=' +
      '"bardFeatures.Arcane Duelist ? 1:Arcane Strike",' +
      '"bardFeatures.Arcane Duelist ? 1:Rallying Cry",' +
      '"bardFeatures.Arcane Duelist ? 6:Bladethirst",' +
      '"bardFeatures.Arcane Duelist ? 18:Mass Bladethirst",' +
      '"bardFeatures.Arcane Duelist ? 2:Combat Casting",' +
      '"bardFeatures.Arcane Duelist ? 6:Disruptive",' +
      '"bardFeatures.Arcane Duelist ? 10:Spellbreaker",' +
      '"bardFeatures.Arcane Duelist ? 14:Penetrating Strike",' +
      '"bardFeatures.Arcane Duelist ? 18:Greater Penetrating Strike",' +
      '"bardFeatures.Arcane Duelist || bardFeatures.Magician ? ' +
        '5:Arcane Bond (Bard)",' +
      '"bardFeatures.Arcane Duelist ? 10:Arcane Armor",' +
      '"bardFeatures.Archivist ? 1:Naturalist",' +
      '"bardFeatures.Archivist ? 6:Lamentable Belaborment",' +
      '"bardFeatures.Archivist ? 18:Pedantic Lecture",' +
      // Moved from level 5 '"bardFeatures.Archivist ? 2:Lore Master",' +
      '"bardFeatures.Archivist ? 2:Magic Lore",' +
      // Moved from level 10 '"bardFeatures.Archivist ? 5:Jack-Of-All-Trades",'+
      '"bardFeatures.Archivist ? 10:Probable Path",' +
      '"bardFeatures.Court Bard ? 1:Satire",' +
      '"bardFeatures.Court Bard ? 3:Mockery",' +
      '"bardFeatures.Court Bard ? 8:Glorious Epic",' +
      '"bardFeatures.Court Bard ? 14:Scandal",' +
      '"bardFeatures.Court Bard ? 1:Heraldic Expertise",' +
      '"bardFeatures.Court Bard ? 5:Wide Audience",' +
      '"bardFeatures.Detective ? 1:Careful Teamwork",' +
      '"bardFeatures.Detective ? 9:True Confession",' +
      '"bardFeatures.Detective ? 15:Show Yourselves",' +
      '"bardFeatures.Detective ? 1:Eye For Detail",' +
      '"bardFeatures.Detective ? 2:Arcane Insight",' +
      '"bardFeatures.Detective ? 1:Arcane Investigation",' +
      '"bardFeatures.Magician ? 1:Dweomercraft",' +
      '"bardFeatures.Magician ? 8:Spell Suppression",' +
      '"bardFeatures.Magician ? 14:Metamagic Mastery (Bard)",' +
      '"bardFeatures.Magician ? 1:Magical Talent",' +
      '"bardFeatures.Magician ? 1:Improved Counterspell",' +
      '"bardFeatures.Magician ? 2:Extended Performance",' +
      '"bardFeatures.Magician ? 2:Expanded Repertoire",' +
      // Handled above '"bardFeatures.Magician ? 5:Arcane Bond (Bard)",' +
      '"bardFeatures.Magician ? 10:Wand Mastery",' +
      '"bardFeatures.Sandman ? 1:Stealspell",' +
      '"bardFeatures.Sandman ? 6:Slumber Song",' +
      '"bardFeatures.Sandman ? 9:Dramatic Subtext",' +
      '"bardFeatures.Sandman ? 15:Greater Stealspell",' +
      '"bardFeatures.Sandman ? 18:Mass Slumber Song",' +
      '"bardFeatures.Sandman ? 20:Spell Catching",' +
      '"bardFeatures.Sandman ? 1:Master Of Deception",' +
      '"bardFeatures.Sandman ? 2:Sneakspell",' +
      '"bardFeatures.Sandman ? 3:Trap Sense",' +
      '"bardFeatures.Sandman ? 5:Sneak Attack",' +
      '"bardFeatures.Savage Skald ? 1:Inspiring Blow",' +
      '"bardFeatures.Savage Skald ? 6:Incite Rage",' +
      '"bardFeatures.Savage Skald ? 10:Song Of The Fallen",' +
      '"bardFeatures.Savage Skald ? 12:Berserkergang",' +
      '"bardFeatures.Savage Skald ? 18:Battle Song",' +
      '"bardFeatures.Sea Singer ? 1:Sea Shanty",' +
      '"bardFeatures.Sea Singer ? 3:Still Water",' +
      '"bardFeatures.Sea Singer ? 6:Whistle The Wind",' +
      '"bardFeatures.Sea Singer ? 18:Call The Storm",' +
      '"bardFeatures.Sea Singer ? 1:World Traveler",' +
      '"bardFeatures.Sea Singer ? 2:Familiar",' +
      '"bardFeatures.Sea Singer ? 2:Sea Legs",' +
      '"bardFeatures.Street Performer ? 1:Disappearing Act",' +
      '"bardFeatures.Street Performer ? 3:Harmless Performer",' +
      '"bardFeatures.Street Performer ? 9:Madcap Prank",' +
      '"bardFeatures.Street Performer ? 15:Slip Through The Crowd",' +
      '"bardFeatures.Street Performer ? 1:Gladhanding",' +
      '"bardFeatures.Street Performer ? 1:Streetwise",' +
      '"bardFeatures.Street Performer ? 5:Quick Change" ' +
    'Selectables=' +
      '"1:Arcane Duelist:Archetype",' +
      '"1:Archivist:Archetype",' +
      '"1:Core Bard:Archetype",' +
      '"1:Court Bard:Archetype",' +
      '"1:Detective:Archetype",' +
      '"1:Magician:Archetype",' +
      '"1:Sandman:Archetype",' +
      '"1:Savage Skald:Archetype",' +
      '"1:Sea Singer:Archetype",' +
      '"1:Street Performer:Archetype"',
  'Cleric':
    'Features=' +
      '"clericFeatures.Agathion Subdomain ? 8:Protective Aura",' +
      '"clericFeatures.Ancestors Subdomain ? 8:Speak With Dead",' +
      '"clericFeatures.Arcane Subdomain ? 1:Arcane Beacon",' +
      '"clericFeatures.Archon Good Subdomain || ' +
       'clericFeatures.Archon Law Subdomain ? 8:Aura Of Menace",' +
      '"clericFeatures.Ash Subdomain ? 8:Wall Of Ashes",' +
      '"clericFeatures.Azata Chaos Subdomain || ' +
       'clericFeatures.Azata Good Subdomain ? 1:Elysium\'s Call",' +
      '"clericFeatures.Blood Subdomain ? 8:Wounding Blade",' +
      '"clericFeatures.Catastrophe Subdomain ? 8:Deadly Weather",' +
      '"clericFeatures.Caves Subdomain ? 8:Tunnel Runner",' +
      '"clericFeatures.Cloud Subdomain ? 8:Thundercloud",' +
      '"clericFeatures.Construct Subdomain ? 8:Animate Servant",' +
      '"clericFeatures.Curse Subdomain ? 1:Malign Eye",' +
      '"clericFeatures.Daemon Subdomain ? 8:Whispering Evil",' +
      '"clericFeatures.Day Subdomain ? 8:Day\'s Resurgence",' +
      '"clericFeatures.Decay Subdomain ? 8:Aura Of Decay",' +
      '"clericFeatures.Deception Subdomain ? 1:Sudden Shift",' +
      '"clericFeatures.Defense Subdomain ? 1:Deflection Aura",' +
      '"clericFeatures.Demon Chaos Subdomain || ' +
       'clericFeatures.Demon Evil Subdomain ? 1:Fury Of The Abyss",' +
      '"clericFeatures.Devil Evil Subdomain || ' +
       'clericFeatures.Devil Law Subdomain ? 1:Hell\'s Corruption",' +
      '"clericFeatures.Divine Subdomain ? 1:Divine Vessel",' +
      '"clericFeatures.Exploration Subdomain ? 1:Door Sight",' +
      '"clericFeatures.Family Subdomain ? 1:Binding Ties",' +
      '"clericFeatures.Fate Subdomain ? 8:Tugging Strands",' +
      '"clericFeatures.Feather Subdomain ? 1:Eyes Of The Hawk",' +
      '"clericFeatures.Ferocity Subdomain ? 1:Ferocious Strike",' +
      '"clericFeatures.Freedom Subdomain ? 1:Liberty\'s Blessing",' +
      '"clericFeatures.Fur Subdomain ? 1:Predator\'s Grace",' +
      '"clericFeatures.Growth Subdomain ? 1:Enlarge",' +
      '"clericFeatures.Heroism Subdomain ? 8:Aura Of Heroism",' +
      '"clericFeatures.Home Subdomain ? 8:Guarded Hearth",' +
      '"clericFeatures.Honor Subdomain ? 1:Honor Bound",' +
      '"clericFeatures.Ice Subdomain ? 8:Body Of Ice",' +
      '"clericFeatures.Inevitable Subdomain ? 1:Command",' +
      '"clericFeatures.Insanity Subdomain ? 1:Insane Focus",' +
      '"clericFeatures.Language Subdomain ? 6:Rune Shift",' +
      '"clericFeatures.Leadership Subdomain ? 1:Inspiring Command (Cleric)",' +
      '"clericFeatures.Light Subdomain ? 1:Blinding Flash",' +
      '"clericFeatures.Loss Subdomain ? 8:Aura Of Forgetfulness",' +
      '"clericFeatures.Love Subdomain ? 1:Adoration",' +
      '"clericFeatures.Lust Subdomain ? 8:Anything To Please",' +
      '"clericFeatures.Martyr Subdomain ? 8:Sacrificial Bond",' +
      '"clericFeatures.Memory Subdomain ? 1:Recall",' +
      '"clericFeatures.Metal Subdomain ? 1:Metal Fist",' +
      '"clericFeatures.Murder Subdomain ? 8:Killing Blow",' +
      '"clericFeatures.Night Subdomain ? 1:Night Hunter",' +
      '"clericFeatures.Nightmare Subdomain ? 1:Fearful Touch",' +
      '"clericFeatures.Oceans Subdomain ? 1:Surge",' +
      '"clericFeatures.Protean Subdomain ? 8:Aura Of Chaos",' +
      '"clericFeatures.Purity Subdomain ? 8:Purifying Touch",' +
      '"clericFeatures.Rage Subdomain ? 8:Rage (Cleric)",' +
      '"clericFeatures.Resolve Subdomain ? 8:Bestow Resolve",' +
      '"clericFeatures.Restoration Subdomain ? 1:Restorative Touch",' +
      '"clericFeatures.Resurrection Subdomain ? 8:Gift Of Life",' +
      '"clericFeatures.Revolution Subdomain ? 8:Powerful Persuader",' +
      '"clericFeatures.Seasons Subdomain ? 1:Untouched By The Seasons",' +
      '"clericFeatures.Smoke Subdomain ? 1:Cloud Of Smoke",' +
      '"clericFeatures.Souls Subdomain ? 1:Touch The Spirit World",' +
      '"clericFeatures.Storms Subdomain ? 6:Gale Aura",' +
      '"clericFeatures.Tactics Subdomain ? 1:Seize The Initiative",' +
      '"clericFeatures.Thievery Subdomain ? 8:Thief Of The Gods",' +
      '"clericFeatures.Thought Subdomain ? 8:Read Minds",' +
      '"clericFeatures.Toil Subdomain ? 8:Aura Of Repetition",' +
      '"clericFeatures.Trade Subdomain ? 1:Silver-Tongued Haggler",' +
      '"clericFeatures.Undead Subdomain ? 1:Death\'s Kiss",' +
      '"clericFeatures.Wards Subdomain ? 6:Warding Rune",' +
      '"clericFeatures.Wind Subdomain ? 1:Wind Blast" ' +
    'Selectables=' +
      '"alignment =~ \'Good\' && deityDomains =~ \'Agathion\' ? ' +
        '1:Agathion Subdomain:Domain",' +
      '"deityDomains =~ \'Ancestors\' ? 1:Ancestors Subdomain",' +
      '"deityDomains =~ \'Arcane\' ? 1:Arcane Subdomain",' +
      '"alignment =~ \'Good\' && deityDomains =~ \'Archon Good\' ? ' +
        '1:Archon Good Subdomain:Domain",' +
      '"alignment =~ \'Lawful\' && deityDomains =~ \'Archon Law\' ? ' +
        '1:Archon Law Subdomain:Domain",' +
      '"deityDomains =~ \'Ash\' ? 1:Ash Subdomain",' +
      '"alignment =~ \'Chaotic\' && deityDomains =~ \'Azata Chaos\' ? ' +
        '1:Azata Chaos Subdomain:Domain",' +
      '"alignment =~ \'Good\' && deityDomains =~ \'Azata Good\' ? ' +
        '1:Azata Good Subdomain:Domain",' +
      '"deityDomains =~ \'Blood\' ? 1:Blood Subdomain",' +
      '"deityDomains =~ \'Catastrophe\' ? 1:Catastrophe Subdomain",' +
      '"deityDomains =~ \'Caves\' ? 1:Caves Subdomain",' +
      '"deityDomains =~ \'Cloud\' ? 1:Cloud Subdomain",' +
      '"deityDomains =~ \'Construct\' ? 1:Construct Subdomain",' +
      '"deityDomains =~ \'Curse\' ? 1:Curse Subdomain",' +
      '"alignment =~ \'Evil\' && deityDomains =~ \'Daemon\' ? ' +
        '1:Daemon Subdomain",' +
      '"deityDomains =~ \'Day\' ? 1:Day Subdomain",' +
      '"deityDomains =~ \'Decay\' ? 1:Decay Subdomain",' +
      '"deityDomains =~ \'Deception\' ? 1:Deception Subdomain",' +
      '"deityDomains =~ \'Defense\' ? 1:Defense Subdomain",' +
      '"alignment =~ \'Chaotic\' && deityDomains =~ \'Demon Chaos\' ? ' +
        '1:Demon Chaos Subdomain:Domain",' +
      '"alignment =~ \'Evil\' && deityDomains =~ \'Demon Evil\' ? ' +
        '1:Demon Evil Subdomain:Domain",' +
      '"alignment =~ \'Evil\' && deityDomains =~ \'Devil Evil\' ? ' +
        '1:Devil Evil Subdomain:Domain",' +
      '"alignment =~ \'Lawful\' && deityDomains =~ \'Devil Law\' ? ' +
        '1:Devil Law Subdomain:Domain",' +
      '"deityDomains =~ \'Divine\' ? 1:Divine Subdomain",' +
      '"deityDomains =~ \'Exploration\' ? 1:Exploration Subdomain",' +
      '"deityDomains =~ \'Family\' ? 1:Family Subdomain",' +
      '"deityDomains =~ \'Fate\' ? 1:Fate Subdomain",' +
      '"deityDomains =~ \'Feather\' ? 1:Feather Subdomain",' +
      '"deityDomains =~ \'Ferocity\' ? 1:Ferocity Subdomain",' +
      '"deityDomains =~ \'Freedom\' ? 1:Freedom Subdomain",' +
      '"deityDomains =~ \'Fur\' ? 1:Fur Subdomain",' +
      '"deityDomains =~ \'Growth\' ? 1:Growth Subdomain",' +
      '"deityDomains =~ \'Heroism\' ? 1:Heroism Subdomain",' +
      '"deityDomains =~ \'Home\' ? 1:Home Subdomain",' +
      '"deityDomains =~ \'Honor\' ? 1:Honor Subdomain",' +
      '"deityDomains =~ \'Ice\' ? 1:Ice Subdomain",' +
      '"alignment =~ \'Lawful\' && deityDomains =~ \'Inevitable\' ? ' +
        '1:Inevitable Subdomain",' +
      '"deityDomains =~ \'Insanity\' ? 1:Insanity Subdomain",' +
      '"deityDomains =~ \'Language\' ? 1:Language Subdomain",' +
      '"deityDomains =~ \'Leadership\' ? 1:Leadership Subdomain",' +
      '"deityDomains =~ \'Light\' ? 1:Light Subdomain",' +
      '"deityDomains =~ \'Loss\' ? 1:Loss Subdomain",' +
      '"deityDomains =~ \'Love\' ? 1:Love Subdomain",' +
      '"deityDomains =~ \'Lust\' ? 1:Lust Subdomain",' +
      '"deityDomains =~ \'Martyr\' ? 1:Martyr Subdomain",' +
      '"deityDomains =~ \'Memory\' ? 1:Memory Subdomain",' +
      '"deityDomains =~ \'Metal\' ? 1:Metal Subdomain",' +
      '"deityDomains =~ \'Murder\' ? 1:Murder Subdomain",' +
      '"deityDomains =~ \'Night\\b\' ? 1:Night Subdomain",' +
      '"deityDomains =~ \'Nightmare\' ? 1:Nightmare Subdomain",' +
      '"deityDomains =~ \'Oceans\' ? 1:Oceans Subdomain",' +
      '"alignment =~ \'Chaotic\' && + deityDomains =~ \'Protean\' ? ' +
        '1:Protean Subdomain",' +
      '"deityDomains =~ \'Purity\' ? 1:Purity Subdomain",' +
      '"deityDomains =~ \'Rage\' ? 1:Rage Subdomain",' +
      '"deityDomains =~ \'Resolve\' ? 1:Resolve Subdomain",' +
      '"deityDomains =~ \'Restoration\' ? 1:Restoration Subdomain",' +
      '"deityDomains =~ \'Resurrection\' ? 1:Resurrection Subdomain",' +
      '"deityDomains =~ \'Revolution\' ? 1:Revolution Subdomain",' +
      '"deityDomains =~ \'Seasons\' ? 1:Seasons Subdomain",' +
      '"deityDomains =~ \'Smoke\' ? 1:Smoke Subdomain",' +
      '"deityDomains =~ \'Souls\' ? 1:Souls Subdomain",' +
      '"deityDomains =~ \'Storms\' ? 1:Storms Subdomain",' +
      '"deityDomains =~ \'Tactics\' ? 1:Tactics Subdomain",' +
      '"deityDomains =~ \'Thievery\' ? 1:Thievery Subdomain",' +
      '"deityDomains =~ \'Thought\' ? 1:Thought Subdomain",' +
      '"deityDomains =~ \'Toil\' ? 1:Toil Subdomain",' +
      '"deityDomains =~ \'Trade\' ? 1:Trade Subdomain",' +
      '"deityDomains =~ \'Undead\' ? 1:Undead Subdomain",' +
      '"deityDomains =~ \'Wards\' ? 1:Wards Subdomain",' +
      '"deityDomains =~ \'Wind\' ? 1:Wind Subdomain"',
  'Druid':
    'Features=' +
      '"druidFeatures.Aquatic Druid ? 2:Aquatic Adaptation (Druid)",' +
      '"druidFeatures.Aquatic Druid ? 3:Natural Swimmer",' +
      '"druidFeatures.Aquatic Druid ? 4:Resist Ocean\'s Fury",' +
      '"druidFeatures.Aquatic Druid ? 9:Seaborn",' +
      '"druidFeatures.Aquatic Druid ? 13:Deep Diver",' +
      '"druidFeatures.Arctic Druid ? 2:Arctic Native",' +
      '"druidFeatures.Arctic Druid ? 3:Icewalking",' +
      '"druidFeatures.Arctic Druid ? 4:Arctic Endurance",' +
      '"druidFeatures.Arctic Druid ? 9:Snowcaster",' +
      '"druidFeatures.Arctic Druid ? 13:Flurry Form",' +
      '"druidFeatures.Blight Druid ? 1:Vermin Empathy",' +
      '"druidFeatures.Blight Druid ? 5:Miasma",' +
      '"druidFeatures.Blight Druid ? 9:Blightblooded",' +
      '"druidFeatures.Blight Druid ? 13:Plaguebearer",' +
      '"druidFeatures.Cave Druid ? 1:Cavesense",' +
      '"druidFeatures.Cave Druid ? 2:Tunnelrunner",' +
      '"druidFeatures.Cave Druid ? 3:Lightfoot",' +
      '"druidFeatures.Cave Druid ? 4:Resist Subterranean Corruption",' +
      '"druidFeatures.Desert Druid ? 2:Desert Native",' +
      '"druidFeatures.Desert Druid ? 3:Sandwalker",' +
      '"druidFeatures.Desert Druid ? 4:Desert Endurance",' +
      '"druidFeatures.Desert Druid ? 9:Shaded Vision",' +
      '"druidFeatures.Desert Druid ? 13:Dunemeld",' +
      '"druidFeatures.Jungle Druid ? 2:Jungle Guardian",' +
      // From level 2 '"druidFeatures.Jungle Druid ? 3:Woodland Stride",'+
      '"druidFeatures.Jungle Druid ? 4:Torrid Endurance",' +
      '"druidFeatures.Jungle Druid ? 13:Verdant Sentinel",' +
      '"druidFeatures.Mountain Druid ? 2:Mountaineer",' +
      '"druidFeatures.Mountain Druid ? 3:Sure-Footed (Druid)",' +
      '"druidFeatures.Mountain Druid ? 4:Spire Walker",' +
      '"druidFeatures.Mountain Druid ? 9:Mountain Stance",' +
      '"druidFeatures.Mountain Druid ? 13:Mountain Stone",' +
      '"druidFeatures.Plains Druid ? 2:Plains Traveler",' +
      '"druidFeatures.Plains Druid ? 3:Run Like The Wind",' +
      '"druidFeatures.Plains Druid ? 4:Savanna Ambush",' +
      '"druidFeatures.Plains Druid ? 9:Canny Charger",' +
      '"druidFeatures.Plains Druid ? 13:Evasion",' +
      '"druidFeatures.Swamp Druid ? 2:Marshwight",' +
      '"druidFeatures.Swamp Druid ? 3:Swamp Strider",' +
      '"druidFeatures.Swamp Druid ? 4:Pond Scum",' +
      '"druidFeatures.Swamp Druid ? 13:Slippery",' +
      '"druidFeatures.Urban Druid ? 1:Spontaneous Casting (Urban Druid)",' +
      '"druidFeatures.Urban Druid ? 2:Lorekeeper",' +
      '"druidFeatures.Urban Druid ? 4:Resist Temptation",' +
      // From level 13 '"druidFeatures.Urban Druid ? 6:A Thousand Faces",' +
      '"druidFeatures.Urban Druid ? 9:Mental Strength",' +
      '"druidFeatures.Animal Shaman ? 5:Totemic Summons",' +
      '"druidFeatures.Animal Shaman ? 9:Bonus Feat (Animal Shaman)",' +
      '"druidFeatures.Bear Totem ? 2:Totem Transformation (Bear)",' +
      '"druidFeatures.Eagle Totem ? 2:Totem Transformation (Eagle)",' +
      '"druidFeatures.Lion Totem ? 2:Totem Transformation (Lion)",' +
      '"druidFeatures.Serpent Totem ? 2:Totem Transformation (Serpent)",' +
      '"druidFeatures.Wolf Totem ? 2:Totem Transformation (Wolf)" ' +
    'Selectables=' +
      '"1:Aquatic Druid:Archetype",' +
      '"1:Arctic Druid:Archetype",' +
      '"1:Blight Druid:Archetype",' +
      '"1:Cave Druid:Archetype",' +
      '"1:Core Druid:Archetype",' +
      '"1:Desert Druid:Archetype",' +
      '"1:Jungle Druid:Archetype",' +
      '"1:Mountain Druid:Archetype",' +
      '"1:Plains Druid:Archetype",' +
      '"1:Swamp Druid:Archetype",' +
      '"1:Urban Druid:Archetype",' +
      '"1:Animal Shaman:Archetype",' +
      '"druidFeatures.Blight Druid ? 1:Familiar:Nature Bond",' +
      '"druidFeatures.Urban Druid || ' +
       'druidFeatures.Serpent Totem ? 1:Charm Domain:Nature Bond",' +
      '"druidFeatures.Urban Druid || ' +
       'druidFeatures.Wolf Totem ? 1:Community Domain:Nature Bond",' +
      '"druidFeatures.Blight Druid || ' +
       'druidFeatures.Cave Druid ? 1:Darkness Domain:Nature Bond",' +
      '"druidFeatures.Blight Druid ? 1:Death Domain:Nature Bond",' +
      '"druidFeatures.Blight Druid ? 1:Destruction Domain:Nature Bond",' +
      '"druidFeatures.Lion Totem ? 1:Glory Domain:Nature Bond",' +
      '"druidFeatures.Urban Druid ? 1:Knowledge Domain:Nature Bond",' +
      '"druidFeatures.Wolf Totem ? 1:Liberation Domain:Nature Bond",' +
      '"druidFeatures.Urban Druid || ' +
       'druidFeatures.Eagle Totem || ' +
       'druidFeatures.Lion Totem ? 1:Nobility Domain:Nature Bond",' +
      '"druidFeatures.Urban Druid || ' +
       'druidFeatures.Bear Totem ? 1:Protection Domain:Nature Bond",' +
      '"druidFeatures.Urban Druid ? 1:Repose Domain:Nature Bond",' +
      '"druidFeatures.Urban Druid ? 1:Rune Domain:Nature Bond",' +
      '"druidFeatures.Bear Totem ? 1:Strength Domain:Nature Bond",' +
      '"druidFeatures.Lion Totem ? 1:Sun Domain:Nature Bond",' +
      '"druidFeatures.Wolf Totem ? 1:Travel Domain:Nature Bond",' +
      '"druidFeatures.Serpent Totem ? 1:Trickery Domain:Nature Bond",' +
      '"druidFeatures.Animal Shaman ? 1:Bear Totem:Totem",' +
      '"druidFeatures.Animal Shaman ? 1:Eagle Totem:Totem",' +
      '"druidFeatures.Animal Shaman ? 1:Lion Totem:Totem",' +
      '"druidFeatures.Animal Shaman ? 1:Serpent Totem:Totem",' +
      '"druidFeatures.Animal Shaman ? 1:Wolf Totem:Totem"',
  'Fighter':
    'Features=' +
      '"fighterFeatures.Archer ? 2:Hawkeye",' +
      '"fighterFeatures.Archer ? 3:Trick Shot (Archer)",' +
      '"fighterFeatures.Archer ? 5:Expert Archer",' +
      '"fighterFeatures.Archer ? 9:Safe Shot",' +
      '"fighterFeatures.Archer ? 13:Evasive Archer",' +
      '"fighterFeatures.Archer ? 17:Volley",' +
      '"fighterFeatures.Archer ? 19:Ranged Defense",' +
      '"fighterFeatures.Crossbowman ? 3:Deadshot",' +
      '"fighterFeatures.Crossbowman ? 5:Crossbow Expert",' +
      '"fighterFeatures.Crossbowman ? 7:Improved Deadshot",' +
      '"fighterFeatures.Crossbowman ? 9:Quick Sniper",' +
      '"fighterFeatures.Crossbowman ? 11:Greater Deadshot",' +
      // Shared w/Archer, handled in classRulesExtra
      // '"fighterFeatures.Crossbowman ? 13:Safe Shot",' +
      '"fighterFeatures.Crossbowman ? 15:Pinpoint Targeting",' +
      '"fighterFeatures.Crossbowman ? 17:Meteor Shot",' +
      '"fighterFeatures.Crossbowman ? 19:Penetrating Shot",' +
      '"fighterFeatures.Free Hand Fighter ? 2:Deceptive Strike",' +
      '"fighterFeatures.Free Hand Fighter ? 3:Elusive",' +
      '"fighterFeatures.Free Hand Fighter ? 5:Singleton",' +
      '"fighterFeatures.Free Hand Fighter ? 9:Timely Tip",' +
      '"fighterFeatures.Free Hand Fighter ? 13:Interference",' +
      '"fighterFeatures.Free Hand Fighter ? 19:Reversal",' +
      '"fighterFeatures.Mobile Fighter ? 2:Agility",' +
      '"fighterFeatures.Mobile Fighter ? 5:Leaping Attack",' +
      '"fighterFeatures.Mobile Fighter ? 11:Rapid Attack",' +
      '"fighterFeatures.Mobile Fighter ? 15:Fleet Footed",' +
      '"fighterFeatures.Mobile Fighter ? 20:Whirlwind Blitz",' +
      '"fighterFeatures.Phalanx Soldier ? 2:Stand Firm",' +
      '"fighterFeatures.Phalanx Soldier ? 3:Phalanx Fighting",' +
      '"fighterFeatures.Phalanx Soldier ? 5:Ready Pike",' +
      '"fighterFeatures.Phalanx Soldier ? 7:Deft Shield",' +
      '"fighterFeatures.Phalanx Soldier ? 9:Shield Ally (Fighter)",' +
      '"fighterFeatures.Phalanx Soldier ? 15:Irresistible Advance",' +
      '"fighterFeatures.Phalanx Soldier ? 20:Shielded Fortress",' +
      '"fighterFeatures.Polearm Master ? 2:Pole Fighting",' +
      '"fighterFeatures.Polearm Master ? 3:Steadfast Pike",' +
      '"fighterFeatures.Polearm Master ? 5:Polearm Training",' +
      '"fighterFeatures.Polearm Master ? 9:Flexible Flanker",' +
      '"fighterFeatures.Polearm Master ? 13:Sweeping Fend",' +
      '"fighterFeatures.Polearm Master ? 17:Step Aside",' +
      '"fighterFeatures.Polearm Master ? 19:Polearm Parry",' +
      '"fighterFeatures.Roughrider ? 2:Steadfast Mount",' +
      '"fighterFeatures.Roughrider ? 3:Armored Charger",' +
      '"fighterFeatures.Roughrider ? 5:Mounted Mettle",' +
      '"fighterFeatures.Roughrider ? 7:Leap From The Saddle",' +
      '"fighterFeatures.Roughrider ? 11:Relentless Steed",' +
      '"fighterFeatures.Roughrider ? 15:Ride Them Down",' +
      '"fighterFeatures.Roughrider ? 15:Unavoidable Onslaught",' +
      '"fighterFeatures.Roughrider ? 19:Indomitable Steed",' +
      '"fighterFeatures.Savage Warrior ? 2:Spark Of Life",' +
      '"fighterFeatures.Savage Warrior ? 5:Natural Savagery",' +
      '"fighterFeatures.Savage Warrior ? 9:Savage Charge",' +
      '"fighterFeatures.Savage Warrior ? 13:Careful Claw",' +
      '"fighterFeatures.Savage Warrior ? 17:Greater Savage Charge",' +
      '"fighterFeatures.Savage Warrior ? 20:Natural Weapon Mastery",' +
      '"fighterFeatures.Shielded Fighter ? 3:Active Defense",' +
      '"fighterFeatures.Shielded Fighter ? 5:Shield Fighter",' +
      '"fighterFeatures.Shielded Fighter ? 9:Shield Buffet",' +
      '"fighterFeatures.Shielded Fighter ? 17:Shield Guard",' +
      '"fighterFeatures.Shielded Fighter ? 19:Shield Mastery",' +
      '"fighterFeatures.Shielded Fighter ? 20:Shield Ward",' +
      '"fighterFeatures.Two-Handed Fighter ? 2:Shattering Strike",' +
      '"fighterFeatures.Two-Handed Fighter ? 3:Overhand Chop",' +
      '"fighterFeatures.Two-Handed Fighter ? 7:Backswing",' +
      '"fighterFeatures.Two-Handed Fighter ? 11:Piledriver",' +
      '"fighterFeatures.Two-Handed Fighter ? 15:Greater Power Attack",' +
      '"fighterFeatures.Two-Handed Fighter ? 19:Devastating Blow",' +
      '"fighterFeatures.Two-Weapon Warrior ? 3:Defensive Flurry",' +
      '"fighterFeatures.Two-Weapon Warrior ? 5:Twin Blades",' +
      '"fighterFeatures.Two-Weapon Warrior ? 9:Doublestrike",' +
      '"fighterFeatures.Two-Weapon Warrior ? 11:Improved Balance",' +
      '"fighterFeatures.Two-Weapon Warrior ? 13:Equal Opportunity",' +
      '"fighterFeatures.Two-Weapon Warrior ? 15:Perfect Balance",' +
      '"fighterFeatures.Two-Weapon Warrior ? 17:Deft Doublestrike",' +
      '"fighterFeatures.Two-Weapon Warrior ? 19:Deadly Defense",' +
      '"fighterFeatures.Weapon Master ? 2:Weapon Guard",' +
      '"fighterFeatures.Weapon Master ? 3:Weapon Training (Weapon Master)",' +
      '"fighterFeatures.Weapon Master ? 5:Reliable Strike",' +
      '"fighterFeatures.Weapon Master ? 9:Mirror Move",' +
      '"fighterFeatures.Weapon Master ? 13:Deadly Critical",' +
      '"fighterFeatures.Weapon Master ? 17:Critical Specialist",' +
      '"fighterFeatures.Weapon Master ? 19:Unstoppable Strike" ' +
    'Selectables=' +
      '"1:Archer:Archetype",' + 
      '"1:Core Fighter:Archetype",' + 
      '"1:Crossbowman:Archetype",' + 
      '"1:Free Hand Fighter:Archetype",' + 
      '"1:Mobile Fighter:Archetype",' + 
      '"1:Phalanx Soldier:Archetype",' + 
      '"1:Polearm Master:Archetype",' + 
      '"1:Roughrider:Archetype",' + 
      '"1:Savage Warrior:Archetype",' + 
      '"1:Shielded Fighter:Archetype",' + 
      '"1:Two-Handed Fighter:Archetype",' + 
      '"1:Two-Weapon Warrior:Archetype",' + 
      '"1:Weapon Master:Archetype"',
  'Monk':
    'Features=' +
      '"monkFeatures.Drunken Master ? 3:Drunken Ki",' +
      '"monkFeatures.Drunken Master ? 5:Drunken Strength",' +
      '"monkFeatures.Drunken Master ? 11:Drunken Courage",' +
      '"monkFeatures.Drunken Master ? 13:Drunken Resilience",' +
      '"monkFeatures.Drunken Master ? 19:Firewater Breath",' +
      '"monkFeatures.Hungry Ghost Monk ? 1:Punishing Kick",' +
      '"monkFeatures.Hungry Ghost Monk ? 5:Steal Ki",' +
      '"monkFeatures.Hungry Ghost Monk ? 7:Life Funnel",' +
      '"monkFeatures.Hungry Ghost Monk ? 11:Life From A Stone",' +
      '"monkFeatures.Hungry Ghost Monk ? 13:Sipping Demon",' +
      '"monkFeatures.Ki Mystic ? 5:Mystic Insight",' +
      '"monkFeatures.Ki Mystic ? 11:Mystic Visions",' +
      '"monkFeatures.Ki Mystic ? 13:Mystic Prescience",' +
      '"monkFeatures.Ki Mystic ? 19:Mystic Persistence",' +
      '"monkFeatures.Monk Of The Empty Hand ? ' +
        '1:Weapon Proficiency (Shuriken)",' +
      '"monkFeatures.Monk Of The Empty Hand ? 3:Versatile Improvisation",' +
      '"monkFeatures.Monk Of The Empty Hand ? ' +
        '4:Ki Pool (Monk Of The Empty Hand)",' +
      '"monkFeatures.Monk Of The Empty Hand ? 5:Ki Weapons",' +
      '"monkFeatures.Monk Of The Four Winds ? 1:Elemental Fist",' +
      '"monkFeatures.Monk Of The Four Winds ? 12:Slow Time",' +
      '"monkFeatures.Monk Of The Four Winds ? 17:Aspect Master",' +
      '"monkFeatures.Monk Of The Four Winds ? 20:Immortality",' +
      '"monkFeatures.Monk Of The Healing Hand ? 7:Ancient Healing Hand",' +
      '"monkFeatures.Monk Of The Healing Hand ? 11:Ki Sacrifice",' +
      '"monkFeatures.Monk Of The Healing Hand ? 20:True Sacrifice",' +
      '"monkFeatures.Monk Of The Lotus ? 1:Touch Of Serenity",' +
      '"monkFeatures.Monk Of The Lotus ? 12:Touch Of Surrender",' +
      '"monkFeatures.Monk Of The Lotus ? 15:Touch Of Peace",' +
      '"monkFeatures.Monk Of The Lotus ? 17:Learned Master",' +
      '"monkFeatures.Monk Of The Sacred Mountain ? 2:Iron Monk",' +
      '"monkFeatures.Monk Of The Sacred Mountain ? 4:Bastion Stance",' +
      '"monkFeatures.Monk Of The Sacred Mountain ? 5:Iron Limb Defense",' +
      '"monkFeatures.Monk Of The Sacred Mountain ? 9:Adamantine Monk",' +
      '"monkFeatures.Monk Of The Sacred Mountain ? 17:Vow Of Silence",' +
      '"monkFeatures.Weapon Adept || monkFeatures.Zen Archer ? ' +
        '1:Perfect Strike",' +
      '"monkFeatures.Weapon Adept ? 2:Way Of The Weapon Master",' +
      '"monkFeatures.Weapon Adept ? 17:Uncanny Initiative",' +
      '"monkFeatures.Weapon Adept ? 20:Pure Power",' +
      // Handled above '"monkFeatures.Zen Archer ? 1:Perfect Strike",' +
      '"monkFeatures.Zen Archer ? 2:Way Of The Bow",' +
      '"monkFeatures.Zen Archer ? 3:Zen Archery",' +
      '"monkFeatures.Zen Archer ? 3:Point-Blank Master",' +
      '"monkFeatures.Zen Archer ? 4:Ki Pool (Zen Archer)",' +
      '"monkFeatures.Zen Archer ? 5:Ki Arrows",' +
      '"monkFeatures.Zen Archer ? 9:Reflexive Shot",' +
      '"monkFeatures.Zen Archer ? 11:Trick Shot (Zen Archer)",' +
      '"monkFeatures.Zen Archer ? 17:Ki Focus Bow" ' +
    'Selectables=' +
      '"1:Core Monk:Archetype",' +
      '"1:Drunken Master:Archetype",' +
      '"1:Hungry Ghost Monk:Archetype",' +
      '"1:Ki Mystic:Archetype",' +
      '"1:Monk Of The Empty Hand:Archetype",' +
      '"1:Monk Of The Four Winds:Archetype",' +
      '"1:Monk Of The Healing Hand:Archetype",' +
      '"1:Monk Of The Lotus:Archetype",' +
      '"1:Monk Of The Sacred Mountain:Archetype",' +
      '"1:Weapon Adept:Archetype",' +
      '"1:Zen Archer:Archetype",' +
      '"monkFeatures.Monk Of The Empty Hand ? 6:Improved Dirty Trick",' +
      '"monkFeatures.Monk Of The Empty Hand ? 6:Improved Steal",' +
      '"monkFeatures.Monk Of The Empty Hand ? 6:Improvised Weapon Mastery",' +
      '"monkFeatures.Zen Archer ? 1:Far Shot",' +
      '"monkFeatures.Zen Archer ? 1:Point-Blank Shot",' +
      '"monkFeatures.Zen Archer ? 1:Precise Shot",' +
      '"monkFeatures.Zen Archer ? 1:Rapid Shot",' +
      '"monkFeatures.Zen Archer ? 6:Focused Shot",' +
      '"monkFeatures.Zen Archer ? 6:Improved Precise Shot",' +
      '"monkFeatures.Zen Archer ? 6:Manyshot",' +
      '"monkFeatures.Zen Archer ? 6:Parting Shot",' +
      '"monkFeatures.Zen Archer ? 10:Pinpoint Targeting",' +
      '"monkFeatures.Zen Archer ? 10:Shot On The Run",' +
      '"monkFeatures.Aspect Master && alignment !~ \'Evil\' ? ' +
        '17:Aspect Of The Carp:Aspect",' +
      '"monkFeatures.Aspect Master && alignment == \'Lawful Good\' ? ' +
        '17:Aspect Of The Ki-Rin:Aspect",' +
      '"monkFeatures.Aspect Master 17:Aspect Of The Monkey:Aspect",' +
      '"monkFeatures.Aspect Master && alignment =~ \'Evil\' ? ' +
        '17:Aspect Of The Oni:Aspect",' +
      '"monkFeatures.Aspect Master 17:Aspect Of The Owl:Aspect",' +
      '"monkFeatures.Aspect Master 17:Aspect Of The Tiger:Aspect"',
  'Paladin':
    'Features=' +
      '"paladinFeatures.Divine Defender ? 3:Shared Defense",' +
      '"paladinFeatures.Hospitaler ? 4:Channel Positive Energy (Hospitaler)",' +
      '"paladinFeatures.Hospitaler ? 11:Aura Of Healing",' +
      '"paladinFeatures.Sacred Servant ? 4:Domain (Paladin)",' +
      '"paladinFeatures.Sacred Servant ? 8:Call Celestial Ally",' +
      '"paladinFeatures.Shining Knight ? 3:Skilled Rider",' +
      '"paladinFeatures.Shining Knight ? 11:Knight\'s Charge",' +
      '"paladinFeatures.Undead Scourge ? 8:Aura Of Life",' +
      '"paladinFeatures.Undead Scourge ? 11:Undead Annihilation",' +
      '"paladinFeatures.Warrior Of The Holy Light ? 4:Power Of Faith",' +
      '"paladinFeatures.Warrior Of The Holy Light ? 14:Shining Light",' +
      '"' + QuilvynUtils.getAttrValueArray(Pathfinder.CLASSES.Cleric, 'Features').filter(x => x.includes('clericDomainFeatures')).map(x => x.replace(/clericDomainFeatures.(\w*)/, 'paladinFeatures.$1 Domain')).join('","') + '" ' +
    'Selectables=' +
      '"1:Core Paladin:Archetype",' +
      '"1:Divine Defender:Archetype",' +
      '"1:Hospitaler:Archetype",' +
      '"1:Sacred Servant:Archetype",' +
      '"1:Shining Knight:Archetype",' +
      '"1:Undead Scourge:Archetype",' +
      '"1:Warrior Of The Holy Light:Archetype",' +
      '"features.Divine Defender ? 5:Divine Armor:Divine Bond",' +
      '"features.Sacred Servant ? 5:Divine Holy Symbol:Divine Bond",' +
      '"' + QuilvynUtils.getAttrValueArray(Pathfinder.CLASSES.Cleric, 'Selectables').filter(x => x.includes('Domain')).map(x => 'paladinFeatures.Sacred Servant && ' + x.replace('1:', '4:')).join('","') + '"',
  'Ranger':
    'Features=' +
      '"rangerFeatures.Beast Master ? 6:Improved Empathic Link",' +
      '"rangerFeatures.Beast Master || rangerFeatures.Horse Lord ? ' +
        '12:Strong Bond",' +
      '"rangerFeatures.Guide ? 1:Ranger\'s Focus",' +
      '"rangerFeatures.Guide ? 4:Terrain Bond",' +
      '"rangerFeatures.Guide ? 9:Ranger\'s Luck",' +
      '"rangerFeatures.Guide ? 11:Inspired Moment",' +
      '"rangerFeatures.Guide ? 16:Improved Ranger\'s Luck",' +
      '"rangerFeatures.Horse Lord ? 4:Mounted Bond",' +
      // Handled above '"rangerFeatures.Horse Lord ? 12:Strong Bond",' +
      '"rangerFeatures.Horse Lord ? 17:Spiritual Bond",' +
      '"rangerFeatures.Infiltrator ? 3:Adaptation",' +
      '"rangerFeatures.Shapeshifter ? 3:Shifter\'s Blessing",' +
      '"rangerFeatures.Shapeshifter ? 12:Dual Form Shifter",' +
      '"rangerFeatures.Shapeshifter ? 20:Master Shifter",' +
      '"rangerFeatures.Skirmisher ? 5:Hunter\'s Tricks",' +
      '"rangerFeatures.Spirit Ranger ? 4:Spirit Bond",' +
      '"rangerFeatures.Spirit Ranger ? 12:Wisdom Of The Spirits",' +
      '"rangerFeatures.Urban Ranger ? 3:Favored Community",' +
      '"rangerFeatures.Urban Ranger ? 3:Trapfinding",' +
      '"rangerFeatures.Urban Ranger ? 7:Push Through",' +
      '"rangerFeatures.Urban Ranger ? 12:Blend In",' +
      '"rangerFeatures.Urban Ranger ? 17:Invisibility Trick" ' +
    'Selectables=' +
      '"2:Combat Style (Crossbow):Combat Style",' +
      '"2:Combat Style (Mounted Combat):Combat Style",' +
      '"2:Combat Style (Natural Weapon):Combat Style",' +
      '"2:Combat Style (Two-Handed Weapon):Combat Style",' +
      '"2:Combat Style (Weapon And Shield):Combat Style",' +
      '"2:Deadly Aim:Crossbow Feat",' +
      '"2:Focused Shot:Crossbow Feat",' +
      '"2:Rapid Reload:Crossbow Feat",' +
      '"6:Crossbow Mastery:Crossbow Feat",' +
      // Crossbow feats that duplicate other styles handled by classRulesExtra
      '"2:Mounted Combat:Mounted Combat Feat",' +
      '"2:Mounted Archery:Mounted Combat Feat",' +
      '"2:Ride-By Attack:Mounted Combat Feat",' +
      '"6:Mounted Shield:Mounted Combat Feat",' +
      '"6:Spirited Charge:Mounted Combat Feat",' +
      '"10:Mounted Skirmisher:Mounted Combat Feat",' +
      '"10:Unseat:Mounted Combat Feat",' +
      '"2:Aspect Of The Beast (Claws Of The Beast):Natural Weapon Feat",' +
      '"2:Aspect Of The Beast (Night Senses):Natural Weapon Feat",' +
      '"2:Aspect Of The Beast (Predator\'s Leap):Natural Weapon Feat",' +
      '"2:Aspect Of The Beast (Wild Instinct):Natural Weapon Feat",' +
      '"2:Improved Natural Weapon:Natural Weapon Feat",' +
      '"2:Rending Claws:Natural Weapon Feat",' +
      '"2:Weapon Focus:Natural Weapon Feat",' +
      '"6:Eldritch Fangs:Natural Weapon Feat",' +
      '"6:Vital Strike:Natural Weapon Feat",' +
      '"10:Multiattack:Natural Weapon Feat",' +
      '"10:Improved Vital Strike:Natural Weapon Feat",' +
      '"2:Cleave:Two-Handed Weapon Feat",' +
      '"2:Power Attack:Two-Handed Weapon Feat",' +
      '"2:Pushing Assault:Two-Handed Weapon Feat",' +
      '"2:Shield Of Swings:Two-Handed Weapon Feat",' +
      '"6:Furious Focus:Two-Handed Weapon Feat",' +
      '"6:Great Cleave:Two-Handed Weapon Feat",' +
      '"10:Dreadful Carnage:Two-Handed Weapon Feat",' +
      '"10:Improved Sunder:Two-Handed Weapon Feat",' +
      '"2:Shield Focus:Weapon And Shield Feat",' +
      '"2:Shield Slam:Weapon And Shield Feat",' +
      '"6:Saving Shield:Weapon And Shield Feat",' +
      '"6:Shield Master:Weapon And Shield Feat",' +
      '"10:Bashing Finish:Weapon And Shield Feat",' +
      '"10:Greater Shield Focus:Weapon And Shield Feat",' +
      // W&S feats that duplicate other styles handled by classRulesExtra
      '"1:Beast Master:Archetype",' +
      '"1:Core Ranger:Archetype",' +
      '"1:Guide:Archetype",' +
      '"1:Horse Lord:Archetype",' +
      '"1:Infiltrator:Archetype",' +
      '"1:Shapeshifter:Archetype",' +
      '"1:Skirmisher:Archetype",' +
      '"1:Spirit Ranger:Archetype",' +
      '"1:Urban Ranger:Archetype",' +
      '"3:Form Of The Bear:Shifter\'s Blessing",' +
      '"3:Form Of The Cat:Shifter\'s Blessing",' +
      '"3:Form Of The Dragon:Shifter\'s Blessing",' +
      '"3:Form Of The Eagle:Shifter\'s Blessing",' +
      '"3:Form Of The Jackal:Shifter\'s Blessing",' +
      '"3:Form Of The Otter:Shifter\'s Blessing",' +
      '"3:Aiding Attack:Hunter\'s Trick",' +
      '"3:Bolster Companion:Hunter\'s Trick",' +
      '"3:Catfall:Hunter\'s Trick",' +
      '"3:Chameleon Step:Hunter\'s Trick",' +
      '"3:Cunning Pantomime:Hunter\'s Trick",' +
      '"3:Defensive Bow Stance:Hunter\'s Trick",' +
      '"3:Deft Stand:Hunter\'s Trick",' +
      '"3:Distracting Attack:Hunter\'s Trick",' +
      '"3:Hateful Attack:Hunter\'s Trick",' +
      '"3:Heel:Hunter\'s Trick",' +
      '"3:Hobbling Attack:Hunter\'s Trick",' +
      '"3:Quick Climb:Hunter\'s Trick",' +
      '"3:Quick Healing:Hunter\'s Trick",' +
      '"3:Quick Swim:Hunter\'s Trick",' +
      '"3:Ranger\'s Counsel:Hunter\'s Trick",' +
      '"3:Rattling Strike:Hunter\'s Trick",' +
      '"3:Second Chance Strike:Hunter\'s Trick",' +
      '"3:Sic \'em:Hunter\'s Trick",' +
      '"3:Skill Sage:Hunter\'s Trick",' +
      '"3:Stag\'s Leap:Hunter\'s Trick",' +
      '"3:Surprise Shift:Hunter\'s Trick",' +
      '"3:Tangling Attack:Hunter\'s Trick",' +
      '"3:Trick Shot:Hunter\'s Trick",' +
      '"3:Uncanny Senses:Hunter\'s Trick",' +
      '"3:Upending Strike:Hunter\'s Trick",' +
      '"3:Vengeance Strike:Hunter\'s Trick"',
  'Rogue':
    'Features=' +
      '"rogueFeatures.Acrobat ? 1:Expert Acrobat",' +
      '"rogueFeatures.Acrobat ? 3:Second Chance (Rogue)",' +
      '"rogueFeatures.Burglar || rogueFeatures.Trapsmith ? 4:Careful Disarm",' +
      '"rogueFeatures.Burglar ? 8:Distraction (Rogue)",' +
      '"rogueFeatures.Cutpurse ? 1:Measure The Mark",' +
      '"rogueFeatures.Cutpurse ? 3:Stab And Grab",' +
      '"rogueFeatures.Investigator ? 1:Follow Up",' +
      '"rogueFeatures.Poisoner || rogueFeatures.Spy ? 1:Poison Use",' +
      '"rogueFeatures.Poisoner ? 3:Master Poisoner",' +
      '"rogueFeatures.Rake ? 1:Bravado\'s Blade",' +
      '"rogueFeatures.Rake ? 3:Rake\'s Smile",' +
      '"rogueFeatures.Scout ? 4:Scout\'s Charge",' +
      '"rogueFeatures.Scout ? 8:Skirmisher (Rogue)",' +
      '"rogueFeatures.Sniper ? 1:Accuracy",' +
      '"rogueFeatures.Sniper ? 3:Deadly Range",' +
      '"rogueFeatures.Spy ? 1:Skilled Liar",' +
      // Handled above '"rogueFeatures.Spy ? 3:Poison Use",' +
      '"rogueFeatures.Swashbuckler ? 1:Martial Training",' +
      '"rogueFeatures.Swashbuckler ? 3:Daring",' +
      '"rogueFeatures.Thug ? 1:Frightening",' +
      '"rogueFeatures.Thug ? 3:Brutal Beating",' +
      // Handled above '"rogueFeatures.Trapsmith ? 4:Careful Disarm",' +
      '"rogueFeatures.Trapsmith ? 8:Trap Master" ' +
    'Selectables=' +
      '"Assault Leader","Befuddling Strike","Camouflage (Rogue)",' +
      '"Canny Observer",Charmer,"Coax Information","Combat Swipe",' +
      '"Cunning Trigger","Distracting Attack (Rogue)","Expert Leaper",' +
      '"Fast Fingers","Fast Getaway","Fast Picks","Follow Clues",' +
      '"Guileful Polyglot","Hard To Fool","Honeyed Words","Lasting Poison",' +
      '"Nimble Climber","Offensive Defense","Peerless Maneuver",' +
      '"Positioning Attack","Powerful Sneak","Quick Disguise",' +
      '"Quick Trapsmith","Snap Shot","Sniper\'s Eye","Strong Impression",' +
      'Survivalist,"Swift Poison","10:Another Day","10:Deadly Cocktail",' +
      '"10:Entanglement Of Blades","10:Fast Tumble","10:Frugal Trapsmith",' +
      '"10:Hunter\'s Surprise","10:Knock-Out Blow","10:Master Of Disguise",' +
      '"10:Redirect Attack","10:Stealthy Sniper","10:Thoughtful Reexamining",' +
      '"features.Powerful Sneak ? 10:Deadly Sneak",' +
      '"1:Acrobat:Archetype",' +
      '"1:Burglar:Archetype",' +
      '"1:Core Rogue:Archetype",' +
      '"1:Cutpurse:Archetype",' +
      '"1:Investigator:Archetype",' +
      '"1:Poisoner:Archetype",' +
      '"1:Rake:Archetype",' +
      '"1:Scout:Archetype",' +
      '"1:Sniper:Archetype",' +
      '"1:Spy:Archetype",' +
      '"1:Swashbuckler:Archetype",' +
      '"1:Thug:Archetype",' +
      '"1:Trapsmith:Archetype"',
  'Sorcerer':
    'Features=' +
      '"sorcererFeatures.Bloodline Aquatic ? 1:Dehydrating Touch",' +
      '"sorcererFeatures.Bloodline Aquatic ? 3:Aquatic Adaptation (Sorcerer)",'+
      '"sorcererFeatures.Bloodline Aquatic ? 9:Aquatic Telepathy",' +
      '"sorcererFeatures.Bloodline Aquatic ? 15:Raise The Deep",' +
      '"sorcererFeatures.Bloodline Aquatic ? 20:Deep One",' +
      '"sorcererFeatures.Bloodline Boreal ? 1:Cold Steel",' +
      '"sorcererFeatures.Bloodline Boreal ? 3:Icewalker",' +
      '"sorcererFeatures.Bloodline Boreal ? 9:Snow Shroud",' +
      '"sorcererFeatures.Bloodline Boreal ? 15:Blizzard (Sorcerer)",' +
      '"sorcererFeatures.Bloodline Boreal ? 20:Child Of Ancient Winters",' +
      '"sorcererFeatures.Bloodline Deep Earth ? 1:Tremor",' +
      '"sorcererFeatures.Bloodline Deep Earth ? 3:Rockseer",' +
      '"sorcererFeatures.Bloodline Deep Earth ? 9:Crystal Shard",' +
      '"sorcererFeatures.Bloodline Deep Earth ? 15:Earth Glide",' +
      '"sorcererFeatures.Bloodline Deep Earth ? 20:Strength Of Stone",' +
      '"sorcererFeatures.Bloodline Dreamspun ? 1:Lullaby",' +
      '"sorcererFeatures.Bloodline Dreamspun ? 3:Combat Precognition",' +
      '"sorcererFeatures.Bloodline Dreamspun ? 9:Dreamshaper",' +
      '"sorcererFeatures.Bloodline Dreamspun ? 15:Eye Of Somnus",' +
      '"sorcererFeatures.Bloodline Dreamspun ? 20:Solipsism",' +
      '"sorcererFeatures.Bloodline Protean ? 1:Protoplasm",' +
      '"sorcererFeatures.Bloodline Protean ? 3:Protean Resistances",' +
      '"sorcererFeatures.Bloodline Protean ? 9:Reality Wrinkle",' +
      '"sorcererFeatures.Bloodline Protean ? 15:Spatial Tear",' +
      '"sorcererFeatures.Bloodline Protean ? 20:Avatar Of Chaos",' +
      '"sorcererFeatures.Bloodline Serpentine ? 1:Serpent\'s Fang",' +
      '"sorcererFeatures.Bloodline Serpentine ? 3:Serpentfriend",' +
      '"sorcererFeatures.Bloodline Serpentine ? 9:Snakeskin",' +
      '"sorcererFeatures.Bloodline Serpentine ? 15:Den Of Vipers",' +
      '"sorcererFeatures.Bloodline Serpentine ? 20:Scaled Soul",' +
      '"sorcererFeatures.Bloodline Shadow ? 1:Shadowstrike",' +
      '"sorcererFeatures.Bloodline Shadow ? 3:Nighteye",' +
      '"sorcererFeatures.Bloodline Shadow ? 9:Shadow Well",' +
      '"sorcererFeatures.Bloodline Shadow ? 15:Enveloping Darkness",' +
      '"sorcererFeatures.Bloodline Shadow ? 20:Shadow Master (Sorcerer)",' +
      '"sorcererFeatures.Bloodline Starsoul ? 1:Minute Meteors",' +
      '"sorcererFeatures.Bloodline Starsoul ? 3:Voidwalker",' +
      '"sorcererFeatures.Bloodline Starsoul ? 9:Aurora Borealis",' +
      '"sorcererFeatures.Bloodline Starsoul ? 15:Breaching The Gulf",' +
      '"sorcererFeatures.Bloodline Starsoul ? 20:Starborn",' +
      '"sorcererFeatures.Bloodline Stormborn ? 1:Thunderstaff",' +
      '"sorcererFeatures.Bloodline Stormborn ? 3:Stormchild",' +
      '"sorcererFeatures.Bloodline Stormborn ? 9:Thunderbolt",' +
      '"sorcererFeatures.Bloodline Stormborn ? 15:Ride The Lightning",' +
      '"sorcererFeatures.Bloodline Stormborn ? 20:Storm Lord",' +
      '"sorcererFeatures.Bloodline Verdant ? 1:Tanglevine",' +
      '"sorcererFeatures.Bloodline Verdant ? 3:Photosynthesis",' +
      '"sorcererFeatures.Bloodline Verdant ? 9:Massmorph",' +
      '"sorcererFeatures.Bloodline Verdant ? 15:Rooting",' +
      '"sorcererFeatures.Bloodline Verdant ? 20:Shepherd Of The Trees" ' +
    'Selectables=' +
      '"1:Bloodline Aquatic:Bloodline",' +
      '"1:Bloodline Boreal:Bloodline",' +
      '"1:Bloodline Deep Earth:Bloodline",' +
      '"1:Bloodline Dreamspun:Bloodline",' +
      '"1:Bloodline Protean:Bloodline",' +
      '"1:Bloodline Serpentine:Bloodline",' +
      '"1:Bloodline Shadow:Bloodline",' +
      '"1:Bloodline Starsoul:Bloodline",' +
      '"1:Bloodline Stormborn:Bloodline",' +
      '"1:Bloodline Verdant:Bloodline"',
  'Wizard':
    'Selectables=' +
      QuilvynUtils.getKeys(PFAPG.SCHOOLS).map(x => '"1:School Specialization (' + x + '):Specialization"').join(',')
};
PFAPG.NPC_CLASSES = {
  'Antipaladin':
    'Require="alignment == \'Chaotic Evil\'" ' +
    'HitDie=d10 Attack=1 SkillPoints=2 Fortitude=1/2 Reflex=1/3 Will=1/2 ' +
    'Skills=' +
      'Bluff,Craft,Disguise,"Handle Animal",Intimidate,' +
      '"Knowledge (Religion)",Profession,Ride,"Sense Motive",Spellcraft,' +
      'Stealth ' +
    'Features=' +
      '"1:Armor Proficiency (Light; Medium; Heavy; Shield)",' +
      '"1:Weapon Proficiency (Simple Weapons; Martial Weapons)",' +
      '"1:Aura Of Evil","1:Detect Good","1:Smite Good","2:Unholy Resilience",' +
      '"2:Touch Of Corruption","3:Aura Of Cowardice","3:Plague Bringer",' +
      '3:Cruelty,"4:Channel Negative Energy","5:Fiendish Boon",' +
      '"8:Aura Of Despair (Antipaladin)","11:Aura Of Vengeance",' +
      '"14:Aura Of Sin","17:Aura Of Depravity","20:Unholy Champion" ' +
    'Selectables=' +
      '"5:Fiendish Servant:Fiendish Boon","5:Fiendish Weapon:Fiendish Boon",' +
      '"3:Cruelty (Fatigued):Cruelty","3:Cruelty (Shaken):Cruelty",' +
      '"3:Cruelty (Sickened):Cruelty","6:Cruelty (Dazed):Cruelty",' +
      '"6:Cruelty (Diseased):Cruelty","6:Cruelty (Staggered):Cruelty",' +
      '"9:Cruelty (Cursed):Cruelty","9:Cruelty (Exhausted):Cruelty",' +
      '"9:Cruelty (Frightened):Cruelty","9:Cruelty (Nauseated):Cruelty",' +
      '"9:Cruelty (Poisoned):Cruelty","12:Cruelty (Blinded):Cruelty",' +
      '"12:Cruelty (Deafened):Cruelty","12:Cruelty (Paralyzed):Cruelty",' +
      '"12:Cruelty (Stunned):Cruelty" ' +
    'CasterLevelDivine="levels.Antipaladin >= 4 ? levels.Antipaladin - 3 : null" ' +
    'SpellAbility=Charisma ' +
    'SpellSlots=' +
      'Antipaladin1:4=0;5=1;9=2;13=3;17=4,' +
      'Antipaladin2:7=0;8=1;12=2;16=3;20=4,' +
      'Antipaladin3:10=0;11=1;15=2;19=3,' +
      'Antipaladin4:13=0;14=1;18=2;20=3',
};
PFAPG.PRESTIGE_CLASSES = {
  'Battle Herald':
    'Require=' +
      '"baseAttack >= 4",' +
      '"features.Challenge","features.Inspire Courage",' +
      '"skills.Diplomacy >= 5","skills.Intimidate >= 5",' +
      '"skills.Perform (Oratory) >= 5","skills.Profession (Soldier) >= 2" ' +
    'HitDie=d10 Attack=1 SkillPoints=4 Fortitude=1/2 Reflex=1/3 Will=1/2 ' +
    'Skills=' +
      'Bluff,Craft,Diplomacy,"Handle Animal",Heal,Intimidate,' +
      '"Knowledge (Engineering)","Knowledge (History)","Knowledge (Local)",' +
      '"Knowledge (Nobility)",Perception,Profession,Ride,"Sense Motive" ' +
    'Features=' +
      '"1:Inspiring Command","1:Improved Leadership","1:Voice Of Authority",' +
      '"2:Easy March","4:Inspire Greatness","5:Banner",' +
      '"6:Teamwork Feat (Battle Herald)","7:Demanding Challenge",' +
      '"8:Persistent Commands","9:Inspire Last Stand","10:Complex Commands" ' +
    'Selectables=' +
      '"1:Battle Magic:Inspiring Command",' +
      '"1:Inspire Hardiness:Inspiring Command",' +
      '"1:Inspired Tactics:Inspiring Command",' +
      '"1:Keep Your Heads:Inspiring Command",' +
      '"1:None Shall Fall:Inspiring Command",' +
      '"1:Pincer Maneuver:Inspiring Command",' +
      '"1:Rally:Inspiring Command",' +
      '"1:Reveille:Inspiring Command",' +
      '"1:Scatter:Inspiring Command",' +
      '"1:Shake It Off:Inspiring Command",' +
      '"1:Sound The Charge:Inspiring Command",' +
      '"features.Scatter ? 1:Sound The Retreat:Inspiring Command",' +
      '"1:Stand Firm (Battle Herald):Inspiring Command",' +
      '"1:Teamwork:Inspiring Command",' +
      '"1:Tuck And Roll:Inspiring Command"',
  'Holy Vindicator':
    'Require=' +
      '"baseAttack >= 5",' +
      '"features.Channel Energy",' +
      '"skills.Knowledge (Religion) >= 5",' +
      '"Sum \'features.(Alignment|Elemental) Channel\' > 0",' +
      '"casterLevelDivine >= 1" ' +
    'HitDie=d10 Attack=1 SkillPoints=2 Fortitude=1/2 Reflex=1/3 Will=1/2 ' +
    'Skills=' +
      'Climb,Heal,Intimidate,"Knowledge (Planes)","Knowledge (Religion)",' +
      'Ride,"Sense Motive",Spellcraft,Swim ' +
    'Features=' +
      '"1:Armor Proficiency (Light; Medium; Heavy; Shield)",' +
      '"1:Weapon Proficiency (Simple Weapons; Martial Weapons)",' +
      '"1:Channel Energy","1:Vindicator\'s Shield","2:Stigmata",' +
      '"2:Divine Caster Level Bonus","3:Faith Healing","4:Divine Wrath",' +
      '"5:Bloodfire","5:Channel Smite","6:Versatile Channel",' +
      '"7:Divine Judgment","9:Bloodrain","10:Divine Retribution"',
  'Horizon Walker':
    'Require=' +
      '"skills.Knowledge (Geography) >= 6",' +
      '"features.Endurance" ' +
    'HitDie=d10 Attack=1 SkillPoints=6 Fortitude=1/2 Reflex=1/3 Will=1/3 ' +
    'Skills=' +
      'Climb,Diplomacy,"Handle Animal","Knowledge (Geography)",' +
      '"Knowledge (Nature)","Knowledge (Planes)",Linguistics,Perception,' +
      'Stealth,Survival,Swim ' +
    'Features=' +
      '"1:Favored Terrain","2:Terrain Mastery","3:Terrain Dominance",' +
      '"10:Master Of All Lands" ' +
    'Selectables=' +
      '"features.Terrain Mastery (Aligned Plane (Chaotic Evil)) ? ' +
        '3:Terrain Dominance (Aligned Plane (Chaotic Evil)):Terrain Dominance",' +
      '"features.Terrain Mastery (Aligned Plane (Chaotic Good)) ? ' +
        '3:Terrain Dominance (Aligned Plane (Chaotic Good)):Terrain Dominance",' +
      '"features.Terrain Mastery (Aligned Plane (Chaotic Neutral)) ? ' +
        '3:Terrain Dominance (Aligned Plane (Chaotic Neutral)):Terrain Dominance",' +
      '"features.Terrain Mastery (Aligned Plane (Lawful Evil)) ? ' +
        '3:Terrain Dominance (Aligned Plane (Lawful Evil)):Terrain Dominance",' +
      '"features.Terrain Mastery (Aligned Plane (Lawful Good)) ? ' +
        '3:Terrain Dominance (Aligned Plane (Lawful Good)):Terrain Dominance",' +
      '"features.Terrain Mastery (Aligned Plane (Lawful Neutral)) ? ' +
        '3:Terrain Dominance (Aligned Plane (Lawful Neutral)):Terrain Dominance",' +
      '"features.Terrain Mastery (Aligned Plane (Neutral Evil)) ? ' +
        '3:Terrain Dominance (Aligned Plane (Neutral Evil)):Terrain Dominance",' +
      '"features.Terrain Mastery (Aligned Plane (Neutral Good)) ? ' +
        '3:Terrain Dominance (Aligned Plane (Neutral Good)):Terrain Dominance",' +
      '"features.Terrain Mastery (Aligned Plane (Neutral)) ? ' +
        '3:Terrain Dominance (Aligned Plane (Neutral)):Terrain Dominance",' +
      '"features.Terrain Mastery (Astral Plane) ? ' +
        '3:Terrain Dominance (Astral Plane):Terrain Dominance",' +
      '"features.Terrain Mastery (Cold) ? ' +
        '3:Terrain Dominance (Cold):Terrain Dominance",' +
      '"features.Terrain Mastery (Desert) ? ' +
        '3:Terrain Dominance (Desert):Terrain Dominance",' +
      '"features.Terrain Mastery (Ethereal Plane) ? ' +
        '7:Terrain Dominance (Ethereal Plane):Terrain Dominance",' +
      '"features.Terrain Mastery (Forest) ? ' +
        '3:Terrain Dominance (Forest):Terrain Dominance",' +
      '"features.Terrain Mastery (Jungle) ? ' +
        '3:Terrain Dominance (Jungle):Terrain Dominance",' +
      '"features.Terrain Mastery (Mountain) ? ' +
        '3:Terrain Dominance (Mountain):Terrain Dominance",' +
      '"features.Terrain Mastery (Plains) ? ' +
        '3:Terrain Dominance (Plains):Terrain Dominance",' +
      '"features.Terrain Mastery (Plane Of Air) ? ' +
        '3:Terrain Dominance (Plane Of Air):Terrain Dominance",' +
      '"features.Terrain Mastery (Plane Of Earth) ? ' +
        '5:Terrain Dominance (Plane Of Earth):Terrain Dominance",' +
      '"features.Terrain Mastery (Plane Of Fire) ? ' +
        '3:Terrain Dominance (Plane Of Fire):Terrain Dominance",' +
      '"features.Terrain Mastery (Plane Of Water) ? ' +
        '3:Terrain Dominance (Plane Of Water):Terrain Dominance",' +
      '"features.Terrain Mastery (Swamp) ? ' +
        '5:Terrain Dominance (Swamp):Terrain Dominance",' +
      '"features.Terrain Mastery (Underground) ? ' +
        '3:Terrain Dominance (Underground):Terrain Dominance",' +
      '"features.Terrain Mastery (Urban) ? ' +
        '3:Terrain Dominance (Urban):Terrain Dominance",' +
      '"features.Terrain Mastery (Water) ? ' +
        '3:Terrain Dominance (Water):Terrain Dominance",' +
      '"2:Terrain Mastery (Aligned Plane (Chaotic Evil)):Terrain Mastery",' +
      '"2:Terrain Mastery (Aligned Plane (Chaotic Good)):Terrain Mastery",' +
      '"2:Terrain Mastery (Aligned Plane (Chaotic Neutral)):Terrain Mastery",' +
      '"2:Terrain Mastery (Aligned Plane (Lawful Evil)):Terrain Mastery",' +
      '"2:Terrain Mastery (Aligned Plane (Lawful Good)):Terrain Mastery",' +
      '"2:Terrain Mastery (Aligned Plane (Lawful Neutral)):Terrain Mastery",' +
      '"2:Terrain Mastery (Aligned Plane (Neutral Evil)):Terrain Mastery",' +
      '"2:Terrain Mastery (Aligned Plane (Neutral Good)):Terrain Mastery",' +
      '"2:Terrain Mastery (Aligned Plane (Neutral)):Terrain Mastery",' +
      '"2:Terrain Mastery (Astral Plane):Terrain Mastery",' +
      '"2:Terrain Mastery (Cold):Terrain Mastery",' +
      '"2:Terrain Mastery (Desert):Terrain Mastery",' +
      '"2:Terrain Mastery (Ethereal Plane):Terrain Mastery",' +
      '"2:Terrain Mastery (Forest):Terrain Mastery",' +
      '"2:Terrain Mastery (Jungle):Terrain Mastery",' +
      '"2:Terrain Mastery (Mountain):Terrain Mastery",' +
      '"2:Terrain Mastery (Plains):Terrain Mastery",' +
      '"2:Terrain Mastery (Plane Of Air):Terrain Mastery",' +
      '"2:Terrain Mastery (Plane Of Earth):Terrain Mastery",' +
      '"2:Terrain Mastery (Plane Of Fire):Terrain Mastery",' +
      '"2:Terrain Mastery (Plane Of Water):Terrain Mastery",' +
      '"2:Terrain Mastery (Swamp):Terrain Mastery",' +
      '"2:Terrain Mastery (Underground):Terrain Mastery",' +
      '"2:Terrain Mastery (Urban):Terrain Mastery",' +
      '"2:Terrain Mastery (Water):Terrain Mastery"',
  'Master Chymist':
    'Require=' +
      '"spellSlots.Alchemist3 >= 1",' +
      'features.Mutagen,"features.Feral Mutagen || features.Infuse Mutagen" ' +
    'HitDie=d10 Attack=1 SkillPoints=2 Fortitude=1/2 Reflex=1/2 Will=1/3 ' +
    'Skills=' +
      'Acrobatics,Climb,"Escape Artist",Intimidate,' +
      '"Knowledge (Dungeoneering)","Sense Motive",Stealth,Swim ' +
    'Features=' +
      '"1:Bomb-Thrower","1:Mutagenic Form","1:Mutate","2:Advanced Mutagen",' +
      '"2:Extract Level Bonus","3:Brutality" ' +
    'Selectables=' +
      '"2:Burly:Advanced Mutagen",' +
      '"2:Disguise:Advanced Mutagen",' +
      '"effectiveAlchemistLevel >= 16/spells.Form Of The Dragon I(Alchemist6 Tran) ? 2:Draconic (Black) Mutagen:Advanced Mutagen",' +
      '"effectiveAlchemistLevel >= 16/spells.Form Of The Dragon I(Alchemist6 Tran) ? 2:Draconic (Blue) Mutagen:Advanced Mutagen",' +
      '"effectiveAlchemistLevel >= 16/spells.Form Of The Dragon I(Alchemist6 Tran) ? 2:Draconic (Green) Mutagen:Advanced Mutagen",' +
      '"effectiveAlchemistLevel >= 16/spells.Form Of The Dragon I(Alchemist6 Tran) ? 2:Draconic (Red) Mutagen:Advanced Mutagen",' +
      '"effectiveAlchemistLevel >= 16/spells.Form Of The Dragon I(Alchemist6 Tran) ? 2:Draconic (White) Mutagen:Advanced Mutagen",' +
      '"effectiveAlchemistLevel >= 16/spells.Form Of The Dragon I(Alchemist6 Tran) ? 2:Draconic (Brass) Mutagen:Advanced Mutagen",' +
      '"effectiveAlchemistLevel >= 16/spells.Form Of The Dragon I(Alchemist6 Tran) ? 2:Draconic (Bronze) Mutagen:Advanced Mutagen",' +
      '"effectiveAlchemistLevel >= 16/spells.Form Of The Dragon I(Alchemist6 Tran) ? 2:Draconic (Copper) Mutagen:Advanced Mutagen",' +
      '"effectiveAlchemistLevel >= 16/spells.Form Of The Dragon I(Alchemist6 Tran) ? 2:Draconic (Gold) Mutagen:Advanced Mutagen",' +
      '"effectiveAlchemistLevel >= 16/spells.Form Of The Dragon I(Alchemist6 Tran) ? 2:Draconic (Silver) Mutagen:Advanced Mutagen",' +
      '"effectiveAlchemistLevel >= 10 ? 2:Dual Mind:Advanced Mutagen",' +
      '"2:Evasion (Master Chymist):Advanced Mutagen",' +
      '"2:Extended Mutagen:Advanced Mutagen",' +
      '"2:Feral Mutagen:Advanced Mutagen",' +
      '"effectiveAlchemistLevel >= 11/features.Feral Mutagen ? 2:Furious Mutagen:Advanced Mutagen",' +
      '"effectiveAlchemistLevel >= 16 ? 2:Grand Mutagen:Advanced Mutagen",' +
      '"effectiveAlchemistLevel >= 12 ? 2:Greater Mutagen:Advanced Mutagen",' +
      '"effectiveAlchemistLevel >= 16/spells.Enlarge Person(Alchemist1 Tran) || spells.Giant Form I(Alchemist6 Tran) || spells.Polymorph(Alchemist5 Tran) ? 2:Growth Mutagen:Advanced Mutagen",' +
      '"2:Night Vision (Master Chymist):Advanced Mutagen",' +
      '"2:Nimble:Advanced Mutagen",' +
      '"2:Restoring Change:Advanced Mutagen",' +
      '"2:Scent (Master Chymist):Advanced Mutagen"',
  'Master Spy':
    'Require=' +
      'features.Deceitful,"features.Iron Will",' +
      '"skills.Bluff >= 7","skills.Disguise >= 7","skills.Perception >= 5",' +
      '"skills.Sense Motive >= 5" ' +
    'HitDie=d8 Attack=3/4 SkillPoints=6 Fortitude=1/3 Reflex=1/2 Will=1/2 ' +
    'Skills=' +
      'Bluff,Diplomacy,"Disable Device",Disguise,"Escape Artist",Knowledge,' +
      'Linguistics,Perception,"Sense Motive","Sleight Of Hand",Stealth,' +
      '"Use Magic Device" ' +
    'Features=' +
      '"1:Art Of Deception","1:Master Of Disguise (Master Spy)",' +
      '"1:Sneak Attack","2:Glib Lie","2:Mask Alignment","3:Nonmagical Aura",' +
      '"3:Superficial Knowledge","4:Concealed Thoughts",' +
      '"4:Quick Change (Master Spy)","5:Elude Detection","5:Slippery Mind",' +
      '"6:Shift Alignment","8:Death Attack","8:Fool Casting","9:Hidden Mind",' +
      '10:Assumption',
  'Nature Warden':
    'Require=' +
      '"baseAttack >= 4",' +
      '"features.Animal Companion","features.Favored Terrain",' +
      '"features.Wild Empathy",' +
      '"skills.Handle Animal >= 5","skills.Knowledge (Geography) >= 5",' +
      '"skills.Knowledge (Nature) >= 5","skills.Survival >= 5",' +
      'hasLevel2DivineSpells ' +
    'HitDie=d8 Attack=3/4 SkillPoints=4 Fortitude=1/2 Reflex=1/3 Will=1/2 ' +
    'Skills=' +
      'Climb,"Handle Animal",Heal,"Knowledge (Geography)",' +
      '"Knowledge (Nature)",Perception,Ride,"Sense Motive",Survival,Swim ' +
    'Features=' +
      '"1:Companion Bond (Nature Warden)","1:Natural Empathy",' +
      '"2:Mystic Harmony","2:Wild Stride","2:Divine Caster Level Bonus",' +
      '"3:Animal Speech",4:Silverclaw,"5:Favored Terrain",' +
      '"5:Survivalist (Nature Warden)",6:Woodforging,"7:Companion Walk",' +
      '"7:Plant Speech",8:Ironpaw,' +
      '"9:Guarded Lands","10:Companion Soul"',
  'Rage Prophet':
    'Require=' +
      '"baseAttack >= 5",' +
      '"features.Oracle\'s Curse","features.Moment Of Clarity",' +
      '"skills.Knowledge (Religion) >= 5",' +
      '"casterLevelDivine >= 1" ' +
    'HitDie=d10 Attack=3/4 SkillPoints=4 Fortitude=1/2 Reflex=1/3 Will=1/2 ' +
    'Skills=' +
      'Climb,Heal,Intimidate,"Knowledge (History)","Knowledge (Religion)",' +
      '"Sense Motive",Spellcraft,Swim ' +
    'Features=' +
      '"1:Savage Seer","1:Spirit Guide","2:Rage Prophet Mystery",' +
      '"2:Raging Healer","2:Divine Caster Level Bonus",' +
      '"3:Indomitable Caster","4:Ragecaster","5:Spirit Guardian",' +
      '"6:Enduring Rage","8:Raging Spellstrength","9:Spirit Warrior",' +
      '"10:Greater Rage"',
  'Stalwart Defender':
    'Require=' +
      '"baseAttack >= 7",' +
      'features.Dodge,features.Endurance,features.Toughness,' +
      '"armorProficiency.Medium || armorProficiency.Heavy" ' +
    'HitDie=d12 Attack=1 SkillPoints=2 Fortitude=1/2 Reflex=1/3 Will=1/2 ' +
    'Skills=' +
      'Acrobatics,Climb,Intimidate,Perception,"Sense Motive" ' +
    'Features=' +
      '"1:Armor Proficiency (Light; Medium; Heavy; Shield; Tower Shield)",' +
      '"1:Weapon Proficiency (Simple Weapons; Martial Weapons)",' +
      '"1:Armor Class Bonus (Stalwart Defender)","1:Defensive Stance",' +
      '"2:Defensive Powers","3:Uncanny Dodge","5:Damage Reduction",' +
      '"7:Improved Uncanny Dodge","9:Mobile Defense","10:Last Word" ' +
    'Selectables=' +
      '"2:Bulwark:Defensive Power",' +
      '"2:Clear Mind:Defensive Power",' +
      '"4:Fearless Defense:Defensive Power",' +
      '"features.Bulwark ? 2:Halting Blow:Defensive Power",' +
      '"4:Immobile:Defensive Power",' +
      '"6:Increased Damage Reduction:Defensive Power",' +
      '"2:Intercept:Defensive Power",' +
      '"2:Internal Fortitude:Defensive Power",' +
      '"6:Mighty Resilience:Defensive Power",' +
      '"2:Renewed Defense:Defensive Power",' +
      '"2:Roused Defense:Defensive Power",' +
      '"2:Smash (Stalwart Defender):Defensive Power",' +
      '"4:Unexpected Strike:Defensive Power"'
};
PFAPG.DEITIES = {
  'Abadar':
    'Domain=Defense,Inevitable,Leadership,Martyr,Metal,Trade',
  'Asmodeus':
    'Domain=Arcane,Ash,Deception,"Devil Evil","Devil Law",Divine,Smoke',
  'Calistria':
    'Domain="Azata Chaos",Curse,Deception,Lust,Memory,Thievery',
  'Cayden Cailean':
    'Domain="Azata Chaos","Azata Good",Exploration,Ferocity,Love,Lust,Resolve',
  'Desna':
    'Domain="Azata Chaos","Azata Good",Curse,Exploration,Fate,Freedom,Revolution',
  'Erastil':
    'Domain="Archon Good","Archon Law",Family,Feather,Fur,Growth,Home',
  'Gorum':
    'Domain=Blood,Ferocity,Protean,Rage,Resolve,Tactics',
  'Gozreh':
    'Domain=Cloud,Decay,Growth,Oceans,Seasons,Wind',
  'Iomedae':
    'Domain="Archon Good","Archon Law",Day,Heroism,Honor,Light,Tactics',
  'Irori':
    'Domain=Inevitable,Language,Memory,Restoration,Resolve,Thought',
  'Lamashtu':
    'Domain=Deception,"Demon Chaos","Demon Evil",Ferocity,Insanity,Nightmare,Thievery',
  'Nethys':
    'Domain=Arcane,Catastrophe,Divine,Defense,Thought,Wards',
  'Norgorber':
    'Domain=Daemon,Deception,Memory,Murder,Thievery,Thought',
  'Pharasma':
    'Domain=Ancestors,Ice,Memory,Murder,Thievery,Thought',
  'Rovagug':
    'Domain=Blood,Catastrophe,"Demon Chaos","Demon Evil",Protean,Rage,Storms',
  'Sarenrae':
    'Domain=Agathion,Day,Heroism,Light,Restoration,Resurrection',
  'Shelyn':
    'Domain=Agathion,Cloud,Defense,Fate,Love,Purity',
  'Torag':
    'Domain="Archon Good","Archon Law",Caves,Construct,Defense,Metal,Toil',
  'Urgathoa':
    'Domain=Blood,Daemon,Divine,Ferocity,Murder,Undead',
  'Zon-Kuthon':
    'Domain=Catastrophe,"Devil Evil","Devil Law",Loss,Murder,Night,Undead'
};

/* Defines rules related to animal companions and familiars. */
PFAPG.aideRules = function(rules, companions, familiars) {
  Pathfinder.aideRules(rules, companions, familiars);
  rules.defineRule
    ('animalCompanionStats.Melee.1', 'eidolonEvolutionsDamage', '=', null);
  rules.defineRule
    ('animalCompanionStats.Melee.2', 'features.Eidolon', '=', '""');
  // Quilvyn doesn't support rules that use concatenation to build a value, so
  // we place the various evolution damage values into a global array, then use
  // join to create the final value.
  rules.defineRule('eidolonEvolutionsDamage',
    'features.Eidolon', '?', '(PFAPG.EED = []) || true',
    'features.Bite Evolution', '=', 'PFAPG.EED.push("%{eidolonDamageMedium}%{eidolonBiteDamageBonus}") && PFAPG.EED.join(",")',
    'features.Claws Evolution', '=', 'PFAPG.EED.push((2 * source) + "@%{eidolonDamageLight}%{eidolonPrimaryDamageBonus}") && PFAPG.EED.join(",")',
    'features.Gore Evolution', '=', 'PFAPG.EED.push("%{eidolonDamageMedium}%{eidolonPrimaryDamageBonus}") && PFAPG.EED.join(",")',
    'features.Pincers Evolution', '=', 'PFAPG.EED.push((2 * source) + "@%{eidolonDamageMedium}%{eidolonSecondaryDamageBonus}") && PFAPG.EED.join(",")',
    'features.Rake Evolution', '=', 'PFAPG.EED.push("2@%{eidolonDamageLight}%{eidolonPrimaryDamageBonus}") && PFAPG.EED.join(",")',
    'features.Slam Evolution', '=', 'PFAPG.EED.push((source>1 ? source + "@" : "") + "%{eidolonDamageHeavy}%{eidolonPrimaryDamageBonus}") && PFAPG.EED.join(",")',
    'features.Sting Evolution', '=', 'PFAPG.EED.push((source>1 ? source + "@" : "") + "%{eidolonDamageLight}%{eidolonPrimaryDamageBonus}") && PFAPG.EED.join(",")',
    'features.Tail Slap Evolution', '=', 'PFAPG.EED.push((source>1 ? source + "@" : "") + "%{eidolonDamageMedium}%{eidolonSecondaryDamageBonus}") && PFAPG.EED.join(",")',
    'features.Tentacle Evolution', '=', 'PFAPG.EED.push((source>1 ? source + "@" : "") + "%{eidolonDamageLight}%{eidolonSecondaryDamageBonus}") && PFAPG.EED.join(",")',
    'features.Wing Buffet Evolution', '=', 'PFAPG.EED.push("%{eidolonDamageLight}%{eidolonSecondaryDamageBonus}") && PFAPG.EED.join(",")'
  );
};

/* Defines rules related to combat. */
PFAPG.combatRules = function(rules, armors, shields, weapons) {
  Pathfinder.combatRules(rules, armors, shields, weapons);
  // Remove crit info for mancatcher--it doesn't crit
  delete rules.choices.notes['weapons.Mancatcher'];
  rules.defineChoice('notes', 'weapons.Mancatcher:%V (%1 %2%3)');
  rules.defineChoice('notes',
    'damageReduction.Adamantine:%V/%N',
    'damageReduction.Piercing:%V/%N'
  );
};

/* Defines rules related to basic character identity. */
PFAPG.identityRules = function(
  rules, alignments, classes, deities, factions, races, tracks, traits,
  prestigeClasses, npcClasses
) {
  let newClasses = Object.assign({}, classes);
  for(let c in classes) {
    if(!QuilvynUtils.getAttrValue(classes[c], 'HitDie')) {
      let features = QuilvynUtils.getAttrValueArray(classes[c], 'Features');
      let selectables =
        QuilvynUtils.getAttrValueArray(classes[c], 'Selectables');
      QuilvynRules.featureListRules(rules, features, c, 'levels.' + c, false);
      QuilvynRules.featureListRules(rules, selectables, c, 'levels.' + c, true);
      delete newClasses[c];
    }
  }
  // PFAPG defines no new races, but this code supports the possibility anyway
  let newRaces = Object.assign({}, races);
  for(let race in races) {
    if(!QuilvynUtils.getAttrValue(races[race], 'Features')) {
      let selectables =
        QuilvynUtils.getAttrValueArray(races[race], 'Selectables');
      QuilvynRules.featureListRules
        (rules, selectables, race, race.charAt(0).toLowerCase() + race.substring(1).replaceAll(' ' , '') + 'Level', true);
      delete newRaces[race];
    }
  }
  Pathfinder.identityRules(
    rules, alignments, newClasses, {}, factions, newRaces, tracks, traits,
    prestigeClasses, npcClasses
  );
  if('Summoner' in newClasses) {
    // Create an invisible selectable feature that consumes the excess
    // evolution points required for some evolutions.
    let summonerSelectables =
      QuilvynUtils.getAttrValueArray(newClasses.Summoner, 'Selectables');
    summonerSelectables.forEach(s => {
      let pieces = s.split(':');
      if(pieces.length > 3 &&
         pieces[2] == 'Evolution' &&
         pieces[3].match(/^\d+$/) &&
         pieces[3] != '1') {
        rules.defineRule('selectableFeatures.excessEvolutionPoints',
          'selectableFeatures.Summoner - ' + pieces[1], '+=', 'source * ' + (pieces[3] - 1)
        );
      }
    });
    // Override consumption values for a few evolutions that consume a
    // different value with multiple selections.
    rules.defineRule('selectableFeatures.excessEvolutionPoints',
      'selectableFeatures.Summoner - Flight Evolution', '+=', '1',
      'selectableFeatures.Summoner - Damage Reduction Evolution', '+=', '2 + source - 1',
      'selectableFeatures.Summoner - Breath Weapon Evolution', '+=', '3',
      'selectableFeatures.Summoner - Fast Healing Evolution', '+=', '3 + source - 1',
      'selectableFeatures.Summoner - Large Evolution', '+=', '3 + (source - 1) * 5'
    );
  }
  for(let c in classes)
    PFAPG.classRulesExtra(rules, c, classes[c]);
  for(let c in prestigeClasses)
    PFAPG.classRulesExtra(rules, c, prestigeClasses[c]);
  for(let c in npcClasses)
    PFAPG.classRulesExtra(rules, c, npcClasses[c]);
  // Append subdomains to each deity's list of domains
  for(let deity in deities) {
    let domains = QuilvynUtils.getAttrValueArray(deities[deity], 'Domain');
    if(rules.deityStats.domains[deity] == null)
      console.log('Unknown deity "' + deity + '"');
    else if(domains.length == 0)
      console.log('No subdomains listed for deity "' + deity + '"');
    else
      rules.deityStats.domains[deity] += '/' + domains.join('/');
  }
  rules.defineRule('deityDomains',
    'deity', '=', QuilvynUtils.dictLit(rules.deityStats.domains) + '[source]'
  );
  for(let race in races)
    PFAPG.raceRulesExtra(rules, race);
};

/* Defines rules related to magic use. */
PFAPG.magicRules = function(rules, schools, spells, spellsLevels) {
  Pathfinder.magicRules(rules, schools, {}, {});
  let allSpells = Object.assign({}, spells, spellsLevels);
  for(let s in allSpells) {
    let attrs = allSpells[s];
    if(!attrs.includes('School=')) {
      if(!(s in Pathfinder.SPELLS)) {
        console.log('Unknown spell "' + s + '"');
        continue;
      }
      attrs = Pathfinder.SPELLS[s] + ' Level=' + attrs;
    }
    let description = QuilvynUtils.getAttrValue(attrs, 'Description');
    let groupLevels = QuilvynUtils.getAttrValueArray(attrs, 'Level');
    let liquids = QuilvynUtils.getAttrValueArray(attrs, 'Liquid');
    let school = QuilvynUtils.getAttrValue(attrs, 'School');
    let schoolAbbr = (school || 'Universal').substring(0, 4);
    for(let i = 0; i < groupLevels.length; i++) {
      let matchInfo = groupLevels[i].match(/^(\D+)(\d+)$/);
      if(!matchInfo) {
        console.log('Bad level "' + groupLevels[i] + '" for spell ' + s);
        continue;
      }
      let group = matchInfo[1];
      let level = matchInfo[2] * 1;
      let fullName = s + '(' + group + level + ' ' + schoolAbbr + ')';
      let domainSpell =
        (rules.getChoices('selectableFeatures') != null &&
         ('Cleric - ' + group + ' Subdomain') in rules.getChoices('selectableFeatures')) ||
        PFAPG.CLASSES.Cleric.includes(group + ' Subdomain');
      Pathfinder.spellRules
        (rules, fullName, school, group, level, description, domainSpell,
         liquids);
      rules.addChoice('spells', fullName, attrs);
    }
  }
  for(let school in schools)
    PFAPG.schoolRulesExtra(rules, school);
};

/* Defines rules related to character aptitudes. */
PFAPG.talentRules = function(
  rules, feats, features, goodies, languages, skills
) {
  Pathfinder.talentRules(rules, feats, features, goodies, languages, skills);
  for(let feat in feats)
    PFAPG.featRulesExtra(rules, feat);
  rules.defineRule('traitCount', '', '=', '2');
};

/*
 * Defines in #rules# the rules associated with class #name#, which has
 * attributes #attrs#, that cannot be directly derived from the attributes
 * passed to classRules.
 */
PFAPG.classRulesExtra = function(rules, name, attrs) {

  let classLevel = 'levels.' + name;
  let featureReplacements = null;

  // For classes that include a core archetype selectable, default to using
  // that selectable if no archetype is selected, thereby supporting the
  // display of characters created by the core Pathfinder plugin
  let archetypes =
    QuilvynUtils.getAttrValueArray(attrs, 'Selectables').filter(x => x.match(/:Archetype$/)).map(x => x.replace(/^\d+:/, '').replace(':Archetype', ''));
  if(archetypes.length > 0) {
    rules.defineRule
      ('selectableFeatureCount.' + name + ' (Archetype)', classLevel, '=', '1');
    let coreArchetype = 'Core ' + name;
    let prefix = name.toLowerCase().replaceAll(' ', '');
    if(archetypes.includes(coreArchetype)) {
      let defaultFlag = prefix + 'DefaultsToCore';
      rules.defineRule(defaultFlag,
        classLevel, '=', '1',
        'suppressUseOfDefaults', '=', '0' // see randomizeOneCharacter
      );
      archetypes.forEach(a => {
        if(a != coreArchetype)
          rules.defineRule(defaultFlag, prefix + 'Features.' + a, '=', '0');
      });
      rules.defineRule('selectableFeatures.' + name + ' - ' + coreArchetype,
        defaultFlag, '=', 'source==1 ? 1 : null'
      );
    }
  }

  if(name == 'Alchemist') {

    rules.defineRule('combatNotes.bomb',
      // Master Chymist level does not change bombs/dy
      classLevel, '=', null,
      'intelligenceModifier', '+', null
    );
    rules.defineRule('effectiveAlchemistLevel', classLevel, '=', null);
    rules.defineRule('featureNotes.discovery',
      classLevel, '=', 'Math.floor(source / 2) + (source==20 ? 1 : 0)'
    );
    rules.defineRule('features.Throw Anything',
      'featureNotes.throwAnything(Alchemist)', '=', '1'
    );
    rules.defineRule('saveNotes.poisonResistance',
      classLevel, '=', 'source<10 ? "resistance " + (source>=8 ? 6 : source>=6 ? 4 : 2) : "immunity"'
    );
    rules.defineRule('selectableFeatureCount.Alchemist (Discovery)',
      'featureNotes.discovery', '=', null
    );
    rules.defineRule('selectableFeatureCount.Alchemist (Grand Discovery)',
      'featureNotes.grandDiscovery', '=', '1'
    );
    rules.defineRule('skillNotes.alchemy', classLevel, '=', null);
    // Presumed properties
    Pathfinder.weaponRules
      (rules, 'Bomb', 'Exotic', 'Ranged', '1d6', 20, 2, 20, ['Thrown']);
    // Remove crit info for bomb--it doesn't crit
    delete rules.choices.notes['weapons.Bomb'];
    rules.defineChoice('notes', 'weapons.Bomb:%V (%1 %2%3)');
    rules.defineRule('bombDamageDice',
      'effectiveAlchemistLevel', '=', 'Math.floor((source + 1) / 2) + "d6"'
    );
    rules.defineRule('bombDamageModifier', 'intelligenceModifier', '=', null);
    rules.defineRule('weapons.Bomb', 'effectiveAlchemistLevel', '=', '1');

  } else if(name == 'Cavalier') {

    rules.defineRule('animalCompanionFeatures.Light Armor Proficiency',
      'companionNotes.mount', '=', '1'
    );
    rules.defineRule('animalCompanionFeatures.Share Spells',
      'animalCompanionHasShareSpells', '?', null
    );
    rules.defineRule('animalCompanionHasShareSpells',
      'companionMasterLevel', '=', '1',
      'companionNotes.mount', '=', '0'
    );
    rules.defineRule
      ('features.Animal Companion', 'companionNotes.mount', '=', '1');

    rules.defineRule('bannerLevel', classLevel, '+=', null);
    rules.defineRule
      ('channelLevel', classLevel, '+=', 'Math.floor(source / 2)');
    rules.defineRule('companionMasterLevel', classLevel, '^=', null);
    rules.defineRule
      ('featCount.Fighter', 'featureNotes.bonusFeat(Cavalier)', '+=', null);
    rules.defineRule('featCount.Teamwork',
      'featureNotes.greaterTactician', '+=', '1',
      'featureNotes.masterTactician', '+=', '1',
      'featureNotes.tactician', '+=', '1'
    );
    rules.defineRule('featureNotes.bonusFeat(Cavalier)',
      classLevel, '+=', 'Math.floor(source / 6)'
    );
    rules.defineRule('selectableFeatureCount.Cavalier (Order)',
      'featureNotes.order', '=', null
    );
    rules.defineRule('skillModifier.Ride', 'skillNotes.mount.1', '+', null);
    rules.defineRule('skillNotes.mount.1',
      'skillNotes.mount', '?', null,
      'skillNotes.armorSkillCheckPenalty', '=', '-source'
    );
    rules.defineRule('tacticianLevel', classLevel, '=', null);
    let allFeats = rules.getChoices('feats');
    ['Mounted Combat', 'Skill Focus (Ride)', 'Spirited Charge', 'Trample',
     'Unseat'].forEach(f => {
      if(f in allFeats)
        allFeats[f] = allFeats[f].replace('Type=','Type="Order Of The Sword",');
    });
    // Order Of The Cockatrice
    rules.defineRule
      ('features.Dazzling Display', 'featureNotes.braggart', '=', '1');
    // Order Of The Shield
    rules.defineRule
      ('features.Stand Still', 'featureNotes.stemTheTide', '=', '1');
    // Order Of The Star
    rules.defineRule('channelLevel', 'magicNotes.calling.1', '+'. null);
    rules.defineRule('layOnHandsLevel', 'magicNotes.calling.1', '+', null);
    rules.defineRule('magicNotes.calling',
      'magicNotes.calling.2', '=', 'source==1 ? "Channel Energy" : source==2 ? "Lay On Hands" : "Channel Energy and Lay On Hands"'
    );
    rules.defineRule('magicNotes.calling.1',
      'features.Calling', '?', null,
      classLevel, '=', 'Math.floor(source / 2)'
    );
    rules.defineRule('magicNotes.calling.2',
      'features.Calling', '?', null,
      'levels.Cleric', '+=', '1',
      'levels.Paladin', '+=', '2'
    );
    // Order Of The Sword
    rules.defineRule
      ('featCount.Order Of The Sword', 'featureNotes.mountedMastery', '=', '1');
    // Reversal of Ride armor penalty is handled by Mount feature
    rules.defineRule('skillModifier.Ride',
      'skillNotes.mountedMastery', '+', 'null' // italics no-op
    );

  } else if(name == 'Inquisitor') {

    let allDeities = rules.getChoices('deitys');
    for(let d in allDeities) {
       QuilvynUtils.getAttrValueArray(allDeities[d], 'Weapon').forEach(w => {
         rules.defineRule('inquisitorFeatures.Weapon Proficiency (' + w + ')',
           classLevel, '?', null,
           'deityFavoredWeapons', '=',
             'source.split("/").includes("' + w + '") ? 1 : null'
         );
         rules.defineRule('features.Weapon Proficiency (' + w + ')',
           'inquisitorFeatures.Weapon Proficiency (' + w + ')', '=', '1'
         );
       });
    }
    for(let s in rules.getChoices('selectableFeatures')) {
      if(s.match(/Inquisitor - .* Domain/)) {
        let domain = s.replace('Inquisitor - ', '').replace(' Domain', '');
        rules.defineRule('inquisitorDomainLevels.' + domain,
          'inquisitorFeatures.' + domain + ' Domain', '?', null,
          'levels.Inquisitor', '=', null
        );
        rules.defineRule('casterLevels.' + domain,
          'inquisitorDomainLevels.' + domain, '+=', null
        );
        rules.defineRule('inquisitorDomainLevel',
          'inquisitorDomainLevels.' + domain, '^=', null
        );
      }
    }
    rules.defineRule
      ('combatNotes.cunningInitiative', 'wisdomModifier', '=', null);
    rules.defineRule('featCount.Teamwork',
      'featureNotes.teamworkFeat(Inquisitor)', '+=', null
    );
    rules.defineRule('featureNotes.teamworkFeat(Inquisitor)',
      classLevel, '+=', 'Math.floor(source / 3)'
    );
    rules.defineRule('selectableFeatureCount.Inquisitor (Domain)',
      'featureNotes.domain(Inquisitor)', '+=', '1'
    );
    rules.defineRule('skillNotes.sternGaze',
      classLevel, '=', 'Math.max(Math.floor(source / 2), 1)'
    );
    rules.defineRule
      ('skillNotes.track', classLevel, '+=', 'Math.floor(source / 2)');

  } else if(name == 'Oracle') {

    rules.defineRule('abilityNotes.armorSpeedAdjustment',
      'abilityNotes.lame.1', '^', 'source.includes("armor") ? 0 : null'
    );
    rules.defineRule('abilityNotes.lame',
      '', '=', '-10',
      'baseSpeed', '+', 'source==20 ? 5 : null'
    );
    rules.defineRule('abilityNotes.lame.1',
      'features.Lame', '?', null,
      'mysteryLevel', '=', 'source<10 ? "" : "/Speed is unaffected by armor"'
    );
    rules.defineRule('combatNotes.deaf',
      'mysteryLevel', '=', 'source<5 ? -4 : source<10 ? -2 : null'
    );
    rules.defineRule('featureNotes.cloudedVision.1',
      'features.Clouded Vision', '?', null,
      'mysteryLevel', '=', 'source<10 ? "": source<15 ? " and 30\' Blindsense" : ", 30\' Blindsense, and 15\' Blindsight"'
    );
    rules.defineRule('featureNotes.revelation',
      classLevel, '+=', 'Math.floor((source + 5) / 4)'
    );
    rules.defineRule('features.Blindsense',
      'featureNotes.cloudedVision.1', '=', 'source.includes("Blindsense") ? 1 : null'
    );
    rules.defineRule('features.Blindsight',
      'featureNotes.cloudedVision.1', '=', 'source.includes("Blindsight") ? 1 : null'
    );
    rules.defineRule('features.Scent',
      'skillNotes.deaf.1', '=', 'source.includes("Scent") ? 1 : null'
    );
    rules.defineRule('initiative', 'combatNotes.deaf', '+', null);
    rules.defineRule('mysteryLevel', classLevel, '+=', null);
    rules.defineRule('saveNotes.lame',
      'mysteryLevel', '=', 'source<5 ? null : source<15 ? "fatigued" : "fatigued and exhausted"'
    );
    rules.defineRule('selectableFeatureCount.Oracle (Curse)',
      "featureNotes.oracle'sCurse", '+=', '1'
    );
    rules.defineRule('selectableFeatureCount.Oracle (Mystery)',
      'featureNotes.mystery', '+=', '1'
    );
    rules.defineRule('skillNotes.blindsense',
      'featureNote.cloudedVision.1', '^=', 'source.includes("Blindsense") ? 30 : null'
    );
    rules.defineRule('skillNotes.blindsight',
      'featureNote.cloudedVision.1', '^=', 'source.includes("Blindsight") ? 15 : null'
    );
    rules.defineRule('skillNotes.deaf.1',
      'features.Deaf', '?', null,
      'mysteryLevel', '=', 'source<10 ? "" : source<15 ? "/Has the Scent feature" : "/Has the Scent feature and 30\' Tremorsense"'
    );
    let allSkills = rules.getChoices('skills');
    for(let s in allSkills) {
      if(s != 'Intimidate' && allSkills[s].match(/charisma/i))
        rules.defineRule('skillModifier.' + s, 'skillNotes.wasting', '+', '-4');
    }
    rules.defineRule
      ('skillNotes.tongues', 'mysteryLevel', '=', 'source<5 ? 1 : 2');
    rules.defineRule('skillNotes.tongues-1',
      'mysteryLevel', '=', 'source>=15 ? "understand and speak" : source>=10 ? "understand" : null'
    );
    let mysteries =
      Object.keys(rules.getChoices('selectableFeatures')).filter(x => x.match(/Oracle - .* Mystery/)).map(x => x.replace(/Oracle - (.*) Mystery/, '$1'));
    mysteries.forEach(m => {
      rules.defineRule('selectableFeatureCount.Oracle (' + m + ' Revelation)',
        'features.' + m + ' Mystery', '?', null,
        'featureNotes.revelation', '=', null
      );
    });
    rules.defineRule('speed', 'abilityNotes.lame', '+', null);
    ['Mage Hand(O0 Tran)', 'Ghost Sound(O0 Illu)', '5:Levitate(O2 Tran)',
     '5:Minor Image(O2 Illu)', '10:Telekinesis(O5 Tran)',
     '15:Reverse Gravity(O7 Tran)'].forEach(s => {
      let pieces = s.split(':');
      let spell = pieces[1] || pieces[0];
      rules.defineRule('spells.' + spell, 'magicNotes.haunted', '=', null);
      if(pieces.length > 1)
        rules.defineRule
          ('spells.' + spell, 'mysteryLevel', '?', 'source >= ' + pieces[0]);
    });

    // Battle Mystery
    rules.defineRule('featCount.General',
      'featureNotes.maneuverMastery', '+', null,
      'featureNotes.weaponMastery(Oracle)', '+', null
    );
    rules.defineRule('featureNotes.maneuverMastery',
      'mysteryLevel', '=', 'source>=11 ? 2 : 1'
    );
    rules.defineRule
      ('featureNotes.resiliency(Oracle)', 'mysteryLevel', '?', 'source >= 7');
    rules.defineRule('featureNotes.weaponMastery(Oracle)',
      'mysteryLevel', '=', 'source>=12 ? 3 : source>=8 ? 2 : 1'
    );
    rules.defineRule('featureNotes.weaponMastery(Oracle).1',
      'features.Weapon Mastery (Oracle)', '?', null,
      'mysteryLevel', '=', 'source>=12 ? ", Improved Critical, and Greater Weapon Focus" : source>=8 ? " and Improved Critical" : ""'
    );
    // Suppress validation errors for Weapon Mastery and Maneuver Mastery feats
    for(let feat in rules.getChoices('feats')) {
      if(feat.match(/^((Greater )?Weapon Focus|Improved Critical)/)) {
        let note =
          'validationNotes.' + feat.charAt(0).toLowerCase() + feat.substring(1).replaceAll(' ', '') + 'Feat';
        rules.defineRule(note, 'featureNotes.weaponMastery(Oracle)', '^', '0');
      } else if(feat.match(/^(Greater|Improved) (Bull Rush|Dirty Trick|Disarm|Drag|Grapple|Overrun|Reposition|Steal|Sunder|Trip)/)) {
        let note =
          'validationNotes.' + feat.charAt(0).toLowerCase() + feat.substring(1).replaceAll(' ', '') + 'Feat';
        rules.defineRule(note, 'featureNotes.maneuverMastery', '^', '0');
      }
    }

    // Bones Mystery
    rules.defineRule('channelLevel', 'magicNotes.undeadServitude.1', '=', null);
    rules.defineRule
      ('features.Command Undead', 'features.Undead Servitude', '=', '1');
    rules.defineRule('magicNotes.undeadServitude.1',
      'features.Undead Servitude', '?', null,
      'mysteryLevel', '=', null
    );
    rules.defineRule('validationNotes.extraChannelFeat',
      'features.Undead Servitude', '=', '0'
    );
    rules.defineRule('validationNotes.improvedChannelFeat',
      'features.Undead Servitude', '=', '0'
    );

    // Flame Mystery
    rules.defineRule('featureNotes.cinderDance',
      'mysteryLevel', '=', 'source>=10 ? "Nimble Moves and Acrobatic Steps features" : source>=5 ? "Nimble Moves feature" : null'
    );
    rules.defineRule('features.Acrobatic Steps',
      'featureNotes.cinderDance', '=', 'source.includes("Acrobatic Steps") ? 1 : null'
    );
    rules.defineRule('features.Nimble Moves',
      'featureNotes.cinderDance', '=', 'source.includes("Nimble Moves") ? 1 : null'
    );
    rules.defineRule('magicNotes.gazeOfFlames',
      'mysteryLevel', '=', 'source>=7 ? source : null'
    );
    rules.defineRule('resistance.Fire',
      'saveNotes.moltenSkin', '^=', 'source.includes("immunity") ? Infinity : source.replace("resistance ", "")'
    );
    rules.defineRule('saveNotes.moltenSkin',
      'mysteryLevel', '=', 'source<5 ? "resistance 5" : source<11 ? "resistance 10" : source<17 ? "resistance 20" : "immunity"'
    );

    // Heavens Mystery
    rules.defineRule
      ('magicNotes.lureOfTheHeavens', 'mysteryLevel', '?', 'source>=10');
    rules.defineRule('saveNotes.finalRevelation(HeavensMystery)',
      'charismaModifier', '=', null
    );

    // Life Mystery
    rules.defineRule('channelLevel', 'featureNotes.channel.1', '+=', null);
    rules.defineRule
      ('features.Channel Energy', 'featureNotes.channel', '=', '1');
    rules.defineRule('featureNotes.channel.1',
      'features.Channel', '?', null,
      'mysteryLevel', '=', null
    );
    rules.defineRule('features.Blindsight', 'featureNotes.lifesense', '=', '1');
    // Oracle channeling gives two fewer uses/dy than Cleric
    rules.defineRule
      ('magicNotes.channelEnergy', 'featureNotes.channel', '+', '-2');

    // Lore Mystery
    // NOTE: This calculation works only if taken at lowest possible (7th) level
    rules.defineRule('abilityNotes.mentalAcuity',
      'mysteryLevel', '=', 'Math.floor((source - 4) / 3)'
    );
    rules.defineRule('combatNotes.sidestepSecret.1',
      'combatNotes.sidestepSecret', '?', null,
      'saveNotes.sidestepSecret', '?', null, // italics
      'charismaModifier', '=', null,
      'dexterityModifier', '+', '-source',
      '', '^', '0'
    );
    rules.defineRule('combatNotes.dexterityArmorClassAdjustment',
      'combatNotes.sidestepSecret.1', '+', null
    );
    rules.defineRule('saveNotes.dexterityReflexAdjustment',
      'combatNotes.sidestepSecret.1', '+', null
    );
    rules.defineRule
      ('skillNotes.blindsight', 'featureNotes.lifesense', '^=', '30');
    rules.defineRule('skillNotes.loreKeeper(Oracle).1',
      'skillNotes.loreKeeper(Oracle)', '?', null,
      'charismaModifier', '=', null,
      'intelligenceModifier', '+', '-source',
      '', '^', '0'
    );
    QuilvynUtils.getKeys(rules.getChoices('skills'), /Knowledge/).forEach(s => {
      rules.defineRule
        ('skillModifier.' + s, 'skillNotes.loreKeeper(Oracle).1', '+', null);
    });

    // Nature Mystery
    rules.defineRule
      ('animalCompanionStats.Int', 'featureNotes.bondedMount', '^', '6');
    rules.defineRule('armorClassDexterityModifier',
      "combatNotes.nature'sWhispers.1", '+', null
    );
    rules.defineRule("combatNotes.nature'sWhispers.1",
      "combatNotes.nature'sWhispers", '?', null,
      'charismaModifier', '=', null,
      'dexterityModifier', '+', '-source'
    );
    rules.defineRule('companionOracleLevel',
      'oracleFeatures.Bonded Mount', '?', null,
      'mysteryLevel', '=', null
    );
    rules.defineRule
      ('companionMasterLevel', 'companionOracleLevel', '^=', null);
    rules.defineRule
      ('features.Animal Companion', 'featureNotes.bondedMount', '=', '1');

    // Stone Mystery
    rules.defineRule
      ('abilityNotes.earthGlide', 'mysteryLevel', '=', 'source + " min"');
    rules.defineRule('featureNotes.stoneStability',
      'mysteryLevel', '=', 'source<5 ? null : source<10 ? "Improved Trip feature" : "Improved Trip and Greater Trip features"'
    );
    rules.defineRule('features.Greater Trip',
      'featureNotes.stoneStability', '=', 'source.includes("Greater Trip") ? 1 : null'
    );
    rules.defineRule('features.Improved Trip',
      'featureNotes.stoneStability', '=', 'source.includes("Improved Trip") ? 1 : null'
    );
    rules.defineRule('resistance.Acid',
      'saveNotes.acidSkin', '^=', 'source.includes("immunity") ? Infinity : source.replace("resistance ", "")'
    );
    rules.defineRule('saveNotes.acidSkin',
      'mysteryLevel', '=', 'source<5 ? "resistance 5" : source<11 ? "resistance 10" : source<17 ? "resistance 20" : "immunity"'
    );

    // Waves Mystery
    rules.defineRule('featureNotes.fluidNature',
      'mysteryLevel', '=', 'source>=5 ? "Dodge feature" : null'
    );
    rules.defineRule('features.Dodge',
      'featureNotes.fluidNature', '=', 'source.includes("Dodge") ? 1 : null'
    );
    rules.defineRule('resistance.Cold',
      'saveNotes.icySkin', '^=', 'source.includes("immunity") ? Infinity : source.replace("resistance ", "")'
    );
    rules.defineRule('saveNotes.icySkin',
      'mysteryLevel', '=', 'source<5 ? "resistance 5" : source<11 ? "resistance 10" : source<17 ? "resistance 20" : "immunity"'
    );

    // Wind Mystery
    rules.defineRule('resistance.Electricity',
      'saveNotes.sparkSkin', '^=', 'source.includes("immunity") ? Infinity : source.replace("resistance ", "")'
    );
    rules.defineRule('saveNotes.sparkSkin',
      'mysteryLevel', '=', 'source<5 ? "resistance 5" : source<11 ? "resistance 10" : source<17 ? "resistance 20" : "immunity"'
    );

  } else if(name == 'Summoner') {

    let features = [
      '1:Darkvision (Companion)', '1:Link (Summoner)',
      '1:Share Spells (Summoner)', '2:Evasion (Companion)',
      '5:Ability Score Increase', '6:Devotion', '9:Multiattack',
      '14:Improved Evasion (Companion)'
    ];
    QuilvynRules.featureListRules
      (rules, features, 'Animal Companion', 'eidolonMasterLevel', false);
    rules.defineRule
      ('features.Biped Eidolon', 'animalCompanion.Biped Eidolon', '=', '1');
    rules.defineRule('features.Quadruped Eidolon',
      'animalCompanion.Quadruped Eidolon', '=', '1'
    );
    rules.defineRule('features.Serpentine Eidolon',
      'animalCompanion.Serpentine Eidolon', '=', '1'
    );
    ['Claws', 'Limbs (Arms)', 'Limbs (Legs)'].forEach(e => {
      rules.defineRule('summonerFeatures.' + e + ' Evolution',
        'companionNotes.bipedEidolon', '+=', '1'
      );
    });
    ['Bite', 'Limbs (Legs)'].forEach(e => {
      rules.defineRule('summonerFeatures.' + e + ' Evolution',
        'companionNotes.quadrupedEidolon', '+=', e=='Limbs (Legs)' ? '2' : '1'
      );
    });
    ['Bite', 'Climb', 'Reach', 'Tail', 'Tail Slap'].forEach(e => {
      rules.defineRule('summonerFeatures.' + e + ' Evolution',
        'companionNotes.serpentineEidolon', '+=', '1'
      );
    });
    rules.defineRule('companionIsNotEidolon',
      'companionMasterLevel', '=', '1',
      'eidolonMasterLevel', '=', '0'
    );
    ['Bonus Tricks', 'Link', 'Share Spells'].forEach(f => {
      rules.defineRule
        ('animalCompanionFeatures.' + f, 'companionIsNotEidolon', '?', null);
    });
    rules.defineRule('companionMasterLevel', 'eidolonMasterLevel', '^=', null);
    rules.defineRule('companionNotes.abilityScoreIncrease',
      classLevel, '=', 'source<10 ? 1 : source<15 ? 2 : 3'
    );
    rules.defineRule('companionNotes.improvedNaturalArmorEvolution',
      'features.Improved Natural Armor Evolution', '=', '2 * source'
    );
    rules.defineRule('companionNotes.largeEvolution',
      'features.Large Evolution', '=', 'source==1 ? "Large" : "Huge"'
    );
    rules.defineRule('companionNotes.limbs(Legs)Evolution',
      'features.Limbs (Legs) Evolution', '=', 'source * 10'
    );
    rules.defineRule('companionNotes.evolutionPool',
      classLevel, '=', 'source + 2 + Math.floor((source + 1) / 5)'
    );
    rules.defineRule('eidolonMasterLevel', classLevel, '=', null);
    rules.defineRule('magicNotes.summonMonster',
      classLevel, '=', '["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"][Math.min(Math.floor((source - 1) / 2), 8)]'
    );
    rules.defineRule('selectableFeatureCount.Summoner (Evolution)',
      'companionNotes.evolutionPool', '=', null
    );

    // Animal companion stats for eidolon
    rules.defineRule('eidolonAC',
      'eidolonMasterLevel', '=', 'Math.floor(source/5) * 4 + (source%5>1?2:0) + (source/5)',
      'animalCompanionStats.Dex', '+', 'source % 2 == 0 ? 0.5 : null',
      'companionNotes.improvedNaturalArmorEvolution', '+', null,
      // Small/Large/Huge AC mods include size and Dex modifiers
      'companionNotes.smallEidolon', '+', '2',
      'companionNotes.largeEvolution', '+', 'source=="Huge" ? -4 : -2',
      // Offset standard companion AC components
      'companionMasterLevel', '+', '-Math.floor(source / 3) * 2',
      'companionACBoosts', '+', '-Math.floor(source)'
    );
    rules.defineRule
      ('animalCompanionStats.AC', 'eidolonAC', '+', 'Math.floor(source)');
    // Size effect on CMB/CMD taken care of in Pathfinder
    rules.defineRule('animalCompanionStats.Con',
      'companionNotes.smallEidolon', '+', '-2',
      'companionNotes.largeEvolution', '+', 'source=="Huge" ? 8 : 4'
    );
    rules.defineRule('animalCompanionStats.Dex',
      'eidolonStrDexBonus', '+', null,
      'companionNotes.smallEidolon', '+', '2',
      'companionNotes.largeEvolution', '+', 'source=="Huge" ? -4 : -2'
    );
    rules.defineRule('animalCompanionStats.HD',
      'eidolonMasterLevel', '=', 'source - Math.floor(source / 4)'
    );
    rules.defineRule('companionBAB',
      'eidolonMasterLevel', '=', 'source - Math.floor(source / 4)'
    );
    rules.defineRule('animalCompanionStats.Feats',
      'eidolonMasterLevel', '=', 'Math.floor((source-1)/8) * 3 + ((source-1)%8<2?1:(source-1)%8<5?2:3)'
    );
    rules.defineRule('eidolonNaturalAttacksAvailable',
      classLevel, '=', '3 + Math.floor((source + 1) / 5)'
    );
    rules.defineRule('eidolonNaturalAttacksChosen',
      'features.Bite Evolution', '+=', '1',
      'features.Claws Evolution', '+=', '1',
      'features.Gore Evolution', '+=', '1',
      'features.Pincers Evolution', '+=', '1',
      'features.Rake Evolution', '+=', '1',
      'features.Slam Evolution', '+=', '1',
      'features.Sting Evolution', '+=', '1',
      'features.Tail Slap Evolution', '+=', '1',
      'features.Tentacle Evolution', '+=', '1',
      'features.Wing Buffet Evolution', '+=', '1'
    );
    QuilvynRules.validAllocationRules(
      rules, 'eidolonNaturalAttacks', 'eidolonNaturalAttacksAvailable',
      'eidolonNaturalAttacksChosen'
    );
    // Suppress error for allocating fewer than max natural attacks
    rules.defineRule
      ('validationNotes.eidolonNaturalAttacksAllocation', '', '^', '0');
    // Standard animal companions have G/G/B base saves; override for Biped's
    // G/B/G and Serpentine's B/G/G
    rules.defineRule('eidolonSaveFort',
      'animalCompanion.Serpentine Eidolon', '=', '0',
      'animalCompanionStats.HD', '+', 'Math.floor(source / 3)'
    );
    rules.defineRule('eidolonSaveRef',
      'animalCompanion.Biped Eidolon', '=', '0',
      'animalCompanionStats.HD', '+', 'Math.floor(source / 3)'
    );
    rules.defineRule('eidolonSaveWill',
      'animalCompanion.Biped Eidolon', '=', '0',
      'animalCompanion.Serpentine Eidolon', '=', '0',
      'animalCompanionStats.HD', '+', '2 + Math.floor(source / 2)'
    );
    rules.defineRule
      ('animalCompanionStats.Save Fort', 'eidolonSaveFort', '=', null);
    rules.defineRule
      ('animalCompanionStats.Save Ref', 'eidolonSaveRef', '=', null);
    rules.defineRule
      ('animalCompanionStats.Save Will', 'eidolonSaveWill', '=', null);
    rules.defineRule('animalCompanionStats.Skills',
      'eidolonMasterLevel', '=', '(source - Math.floor(source / 4)) * 4'
    );
    rules.defineRule('animalCompanionStats.Size',
      'companionNotes.smallEidolon', '=', '"S"',
      'companionNotes.largeEvolution', '=', 'source.charAt(0)'
    );
    rules.defineRule('animalCompanionStats.Speed',
      'companionNotes.limbs(Legs)Evolution', '+', null
    );
    rules.defineRule('eidolonStrDexBonus',
      'eidolonMasterLevel', '=', 'Math.floor(source/5) * 2 + (source%5>1?1:0)',
      // Offset standard companion StrDex bonus
      'companionMasterLevel', '+', '-Math.floor(source / 3)'
    );
    rules.defineRule('animalCompanionStats.Str',
      'eidolonStrDexBonus', '+', null,
      'companionNotes.smallEidolon', '+', '-4',
      'companionNotes.largeEvolution', '+', 'source=="Huge" ? 16 : 8'
    );
    rules.defineRule
      ('animalCompanionStats.Tricks', 'eidolonMasterLevel', 'v', '0');

    // Eidolon attack and damage
    rules.defineRule('eidolonAttackAdjustment',
      'features.eidolon', '?', null,
      'animalCompanionStats.HD', '=', 'Math.floor((source + 3) / 4)'
    );
    rules.defineRule('companionAttack',
      'eidolonAttackAdjustment', '+', null,
      // Small/Large/Huge attack mods net attack and Str modifiers
      'companionNotes.smallEidolon', '+', '-1',
      'companionNotes.largeEvolution', '+', 'source=="Huge" ? 6 : 3'
    );
    rules.defineRule('companionAttackBoosts',
      'eidolonMasterLevel', '=', 'Math.floor(source / 5)'
    );
    rules.defineRule('eidolonDamageLight',
      'features.Eidolon', '?', null,
      'animalCompanionStats.Size', '=', 'source=="S" ? "1d3" : source=="M" ? "1d4" : source=="L" ? "1d6" : "1d8"'
    );
    rules.defineRule('eidolonDamageMedium',
      'features.Eidolon', '?', null,
      'animalCompanionStats.Size', '=', 'source=="S" ? "1d4" : source=="M" ? "1d6" : source=="L" ? "1d8" : "2d6"'
    );
    rules.defineRule('eidolonDamageHeavy',
      'features.Eidolon', '?', null,
      'animalCompanionStats.Size', '=', 'source=="S" ? "1d6" : source=="M" ? "1d8" : source=="L" ? "2d6" : "2d8"'
    );
    rules.defineRule('eidolonBiteDamageBonus',
      'eidolonBiteDamageBonus.1', '=', 'source!=0 ? QuilvynUtils.signed(Math.floor(source)) : ""',
      'eidolonSingleDamageBonus', '=', 'QuilvynUtils.signed(source)'
    );
    rules.defineRule('eidolonBiteDamageBonus.1',
      'features.Bite Evolution', '=', 'source<2 ? 1 : 1.5',
      'animalCompanionStats.Str', '*', 'Math.floor((source-10)/2)'
    );
    rules.defineRule('eidolonPrimaryDamageBonus',
      'features.Eidolon', '?', null,
      'animalCompanionStats.Str', '=', 'source<10||source>11 ? QuilvynUtils.signed(Math.floor((source-10)/2)) : ""',
      'eidolonSingleDamageBonus', '=', 'QuilvynUtils.signed(source)'
    );
    rules.defineRule('eidolonSecondaryDamageBonus',
      'features.Eidolon', '?', null,
      'animalCompanionStats.Str', '=', 'source<10||source>13 ? QuilvynUtils.signed(Math.floor((source-10)/4)) : ""',
      'eidolonSingleDamageBonus', '=', 'QuilvynUtils.signed(source)'
    );
    rules.defineRule('eidolonSingleDamageBonus',
      'eidolonNaturalAttacksChosen', '?', 'source<2',
      'animalCompanionStats.Str', '=', 'source>13 ? Math.floor(Math.floor((source-10) / 2) * 1.5) : null'
    );

  } else if(name == 'Witch') {

    rules.defineRule('familiarMasterLevel', classLevel, '+=', null);
    rules.defineRule
      ('featureNotes.hex', classLevel, '=', 'Math.floor(source / 2) + 1');
    rules.defineRule('features.Deliver Touch Spells',
      classLevel, '=', 'source>=3 ? 1 : null'
    );
    rules.defineRule
      ('features.Familiar', "featureNotes.witch'sFamiliar", '=', '1');
    rules.defineRule('hexDC',
      classLevel, '=', '10 + Math.floor(source / 2)',
      'intelligenceModifier', '+', null
    );
    rules.defineRule
      ('selectableFeatureCount.Witch (Hex)', 'featureNotes.hex', '+=', null);
    rules.defineRule('selectableFeatureCount.Witch (Patron)',
      'featureNotes.patron', '+=', '1'
    );

  } else if(name == 'Barbarian') {

    featureReplacements = {
      'Damage Reduction':[
        'Invulnerability', 'Keen Senses (Barbarian)', 'Natural Toughness'
      ],
      'Fast Movement (Barbarian)':[
        'Destructive', 'Fast Rider', 'Raging Drunk', 'Skilled Thrower'
      ],
      'Improved Uncanny Dodge':[
        'Bestial Mount', 'Improved Savage Grapple', 'Invulnerability'
      ],
      'Trap Sense':[
        'Battle Scavenger', 'Elemental Fury', 'Extreme Endurance',
        'Naked Courage', 'Pit Fighter', 'Sixth Sense'
      ],
      'Uncanny Dodge':[
        'Bestial Mount', 'Invulnerability', 'Savage Grapple'
      ]
    };

    // Breaker
    // Brutal Pugilist
    // Drunken Brute
    // Elemental Kin
    // Hurler
    let allWeapons = rules.getChoices('weapons');
    for(let w in allWeapons) {
      if(allWeapons[w].includes('Thrown'))
        rules.defineRule(w.charAt(0).toLowerCase() + w.substring(1).replaceAll(' ', '') + 'Range',
          'combatNotes.skilledThrower', '+', '10'
        );
    }
    // Invulnerable Rager
    rules.defineRule('combatNotes.invulnerability',
      classLevel, '=', 'Math.max(Math.floor(source / 2), 1)'
    );
    rules.defineRule('combatNotes.invulnerability-1',
      'combatNotes.invulnerability', '=', 'source * 2'
    );
    rules.defineRule
      ('damageReduction.-', 'combatNotes.invulnerability', '^=', null);
    // Mounted Fury
    rules.defineRule
      ('animalCompanionStats.Speed', 'companionNotes.fastRider', '+', '10');
    rules.defineRule('companionBarbarianLevel',
      'features.Bestial Mount', '?', null,
      classLevel, '+=', 'source - 4'
    );
    rules.defineRule
      ('companionMasterLevel', 'companionBarbarianLevel', '+=', null);
    rules.defineRule
      ('features.Animal Companion', 'featureNotes.bestialMount', '=', '1');
    // Savage Barbarian
    rules.defineRule
      ('armorClassDodgeModifier', 'combatNotes.nakedCourage.1', '+=', null);
    rules.defineRule('armorClassNaturalArmorModifier',
      'combatNotes.naturalToughness.1', '+=', null
    );
    rules.defineRule('combatNotes.nakedCourage',
      classLevel, '=', 'Math.floor((source + 3) / 6)'
    );
    rules.defineRule('combatNotes.nakedCourage.1',
      'armor', '?', 'source == "None"',
      'combatNotes.nakedCourage', '=', null
    );
    rules.defineRule('combatNotes.naturalToughness',
      classLevel, '=', 'Math.floor((source - 4) / 3)'
    );
    rules.defineRule('combatNotes.naturalToughness.1',
      'armor', '?', 'source == "None"',
      'combatNotes.naturalToughness', '=', null
    );
    // Superstitious
    rules.defineRule
      ('combatNotes.sixthSense', classLevel, '=', 'Math.floor(source / 3)');
    let senses = {
      'Low-Light Vision':7, 'Darkvision':10, 'Scent':13, 'Blindsense':16,
      'Blindsight':19
    };
    for(let s in senses)
      rules.defineRule('features.' + s,
        'featureNotes.keenSenses(Barbarian)', '=', 'dict["levels.Barbarian"]>=' + senses[s] + ' ? 1 : null'
      );
    rules.defineRule('skillNotes.blindsense',
      'featureNotes.keenSenses(Barbarian)', '^=', 'dict["levels.Barbarian"]>=13 ? 30 : null'
    );
    rules.defineRule('skillNotes.blindsight',
      'featureNotes.keenSenses(Barbarian)', '^=', 'dict["levels.Barbarian"]>=19 ? 30 : null'
    );
    // Totem Warrior
    // Rage Powers
    rules.defineRule
      ('combatNotes.beastTotem', classLevel, '=', '1 + Math.floor(source / 4)');

  } else if(name == 'Bard') {

    featureReplacements = {
      'Bardic Knowledge':[
        'Arcane Strike', 'Heraldic Expertise', 'Eye For Detail',
        'Magical Talent', 'Master Of Deception', 'World Traveler', 'Streetwise'
      ],
      'Countersong':[
        'Rallying Cry', 'Improved Counterspell', 'Sea Shanty', 'Gladhanding'
      ],
      'Deadly Performance':['Spell Catching'],
      'Dirge Of Doom':['Glorious Epic', 'Spell Suppression'],
      'Fascinate':['Inspiring Blow'],
      'Frightening Tune':['Scandal', 'Metamagic Mastery (Bard)'],
      'Inspire Competence':[
        'Mockery', 'Trap Sense', 'Still Water', 'Harmless Performer'
      ],
      'Inspire Courage':[
        'Naturalist', 'Satire', 'Careful Teamwork', 'Dweomercraft',
        'Stealspell', 'Disappearing Act'
      ],
      'Inspire Greatness':[
        'True Confession', 'Dramatic Subtext', 'Madcap Prank'
      ],
      'Inspire Heroics':[
        'Show Yourselves', 'Greater Stealspell', 'Slip Through The Crowd'
      ],
      'Jack-Of-All-Trades':[
        'Arcane Armor', 'Wide Audience', 'Wand Mastery', 'Song Of The Fallen'
      ],
      'Lore Master':[
        'Arcane Bond (Bard)', 'Wide Audience', 'Sneak Attack', 'Quick Change'
      ],
      'Mass Suggestion':[
        'Mass Bladethirst', 'Pedantic Lecture', 'Mass Slumber Song',
        'Battle Song', 'Call The Storm'
      ],
      'Soothing Performance':['Berserkergang'],
      'Suggestion':[
        'Bladethirst', 'Lamentable Belaborment', 'Slumber Song', 'Incite Rage',
        'Whistle The Wind'
      ],
      'Versatile Performance':[
        // Easier to list Arcane Duelist and Archivist instead of features
        'Arcane Duelist', 'Archivist', 'Arcane Investigation',
        'Expanded Repertoire', 'Sneakspell', 'Familiar'
      ],
      'Well-Versed':[
        // Easier to list Arcane Duelist instead of features
        'Arcane Duelist', 'Magic Lore', 'Arcane Insight',
        'Extended Performance', 'Sea Legs'
      ]
    };

    // Arcane Duelist
    rules.defineRule('armorProficiency.Heavy',
      'combatNotes.arcaneArmor', '=', 'source.includes("Heavy") ? 1 : null'
    );
    rules.defineRule('armorProficiency.Medium',
      'combatNotes.arcaneArmor', '=', '1'
    );
    rules.defineRule('combatNotes.arcaneArmor',
      classLevel, '=', 'source>=16 ? " and Heavy" : ""'
    );
    rules.defineRule('magicNotes.arcaneArmor',
      classLevel, '=', 'source>=16 ? "heavy" : "medium"'
    );
    rules.defineRule('magicNotes.arcaneArmor.1',
      'magicNotes.arcaneArmor', '=', 'source=="heavy" ? -3 : -2',
      'armorWeight', '+', null
    );
    rules.defineRule('magicNotes.arcaneSpellFailure',
      'magicNotes.arcaneArmor.1', 'v', 'source<=0 ? 0 : null'
    );

    // Archivist
    // Archivists get Jack-Of-All-Trades and Lore Master early
    rules.defineRule('archivistLevel',
      'bardFeatures.Archivist', '?', null,
      'levels.Bard', '=', null
    );
    rules.defineRule('bardFeatures.Jack-Of-All-Trades',
      'archivistLevel', '=', 'source>=5 ? 1 : null'
    );
    rules.defineRule('bardFeatures.Lore Master',
      'archivistLevel', '=', 'source>=2 ? 1 : null'
    );
    rules.defineRule('skillNotes.jack-Of-All-Trades-1',
      'archivistLevel', '=', 'source>=11 ? 1 : null'
    );
    rules.defineRule('skillNotes.jack-Of-All-Trades.1',
      'archivistLevel', '=', 'source>=17 ? "; may take 10 on any skill" : ""'
    );
    rules.defineRule('skillNotes.loreMaster',
      'archivistLevel', '^=', 'Math.floor((source+4) / 6)'
    );

    // Court Bard
    rules.defineRule('skillNotes.heraldicExpertise',
      classLevel, '=', 'Math.max(Math.floor(source / 2), 1)'
    );

    // Detective
    rules.defineRule('skillNotes.eyeForDetail',
      classLevel, '=', 'Math.max(Math.floor(source / 2), 1)'
    );
    rules.defineRule('skillNotes.eyeForDetail-1',
      classLevel, '=', 'Math.max(Math.floor(source / 2), 1)'
    );

    // Magician
    rules.defineRule
      ('skillNotes.magicalTalent', classLevel, '=', 'Math.floor(source / 2)');

    // Sandman
    rules.defineRule('sandmanLevel',
      'bardFeatures.Sandman', '?', null,
      classLevel, '=', null
    );
    rules.defineRule
      ('saveNotes.trapSense', classLevel, '+=', 'Math.floor(source / 3)');
    rules.defineRule('skillNotes.masterOfDeception',
      classLevel, '=', 'Math.floor(source / 2)'
    );
    rules.defineRule
      ('sneakAttack', 'sandmanLevel', '=', 'Math.floor(source / 5)');

    // Sea Singer
    rules.defineRule
      ('familiarMasterLevel', classLevel, '+=', 'source>=2 ? source : null');
    rules.defineRule
      ('skillNotes.worldTraveler', classLevel, '=', 'Math.floor(source / 2)');

    // Street Performer
    rules.defineRule('skillNotes.streetwise',
      classLevel, '=', 'Math.max(Math.floor(source / 2), 1)'
    );

  } else if(name == 'Cleric') {

    let subdomains = {
      'Air':['Cloud', 'Wind'],
      'Animal':['Feather', 'Fur'],
      'Artifice':['Construct', 'Toil'],
      'Chaos':['Azata Chaos', 'Demon Chaos', 'Protean'],
      'Charm':['Love', 'Lust'],
      'Community':['Family', 'Home'],
      'Darkness':['Loss', 'Night'],
      'Death':['Murder', 'Undead'],
      'Destruction':['Catastrophe', 'Rage'],
      'Earth':['Caves', 'Metal'],
      'Evil':['Daemon', 'Demon Evil', 'Devil Evil'],
      'Fire':['Ash', 'Smoke'],
      'Glory':['Heroism', 'Honor'],
      'Good':['Agathion', 'Archon Good', 'Azata Good'],
      'Healing':['Restoration', 'Resurrection'],
      'Knowledge':['Memory', 'Thought'],
      'Law':['Archon Law', 'Devil Law', 'Inevitable'],
      'Liberation':['Freedom', 'Revolution'],
      'Luck':['Curse', 'Fate'],
      'Madness':['Insanity', 'Nightmare'],
      'Magic':['Arcane', 'Divine'],
      'Nobility':['Leadership', 'Martyr'],
      'Plant':['Decay', 'Growth'],
      'Protection':['Defense', 'Purity'],
      'Repose':['Ancestors', 'Souls'],
      'Rune':['Language', 'Wards'],
      'Strength':['Ferocity', 'Resolve'],
      'Sun':['Day', 'Light'],
      'Travel':['Exploration', 'Trade'],
      'Trickery':['Deception', 'Thievery'],
      'War':['Blood', 'Tactics'],
      'Water':['Ice', 'Oceans'],
      'Weather':['Seasons', 'Storms']
    };
    for(let d in subdomains) {
      subdomains[d].forEach(s => {
        rules.defineRule('casterLevels.' + s,
          'features.' + s + ' Subdomain', '?', null,
          'levels.Cleric', '=', null
        );
        rules.defineRule
          ('clericDomainFeatures.' + d, 'casterLevels.' + s, '=', '1');
        rules.defineRule('casterLevels.' + d, 'casterLevels.' + s, '^=', null);
        // Clerics w/no deity don't need to match deity domain
        rules.defineRule('validationNotes.cleric-' + s.replaceAll(' ', '') + 'SubdomainSelectableFeature',
          'deity', '+', 'source == "None" ? 1 : null'
        );
      });
    }
    featureReplacements = {
      'Acid Dart (Earth)':['Metal Fist'],
      'Acid Resistance':['Tunnel Runner'],
      'Agile Feet':['Door Sight', 'Silver-Tongued Haggler'],
      'Aura Of Protection':['Purifying Touch'],
      'Battle Rage':['Seize The Initiative'],
      'Bit Of Luck':['Malign Eye'],
      'Bleeding Touch':["Death's Kiss"],
      'Bramble Armor':['Aura Of Decay'],
      'Calming Touch':['Binding Ties'],
      'Charming Smile':['Anything To Please'],
      'Chaos Blade':['Aura Of Chaos'],
      'Cold Resistance':['Body Of Ice'],
      'Copycat':['Sudden Shift'],
      'Dancing Weapons':['Animate Servant', 'Aura Of Repetition'],
      'Dazing Touch (Charm)':['Adoration'],
      "Death's Embrace":['Killing Blow'],
      'Destructive Aura':['Deadly Weather', 'Rage (Cleric)'],
      'Divine Presence':['Aura Of Heroism'],
      'Electricity Resistance':['Thundercloud'],
      'Eyes Of Darkness':['Aura Of Forgetfulness'],
      'Fire Resistance':['Wall Of Ashes'],
      'Fire Bolt':['Cloud Of Smoke'],
      "Freedom's Call":['Powerful Persuader'],
      'Gentle Rest':['Touch The Spirit World'],
      'Good Fortune':['Tugging Strands'],
      'Icicle':['Surge'],
      'Hand Of The Acolyte':['Arcane Beacon', 'Divine Vessel'],
      "Healer's Blessing":['Gift Of Life'],
      'Holy Lance':['Protective Aura', 'Aura Of Menace'],
      'Inspiring Word':['Inspiring Command (Cleric)'],
      'Leadership (Cleric)':['Sacrificial Bond'],
      'Liberation':["Liberty's Blessing"],
      'Lightning Arc':['Wind Blast'],
      'Lightning Lord':['Gale Aura'],
      'Lore Keeper':['Recall'],
      "Master's Illusion":['Thief Of The Gods'],
      'Might Of The Gods':['Bestow Resolve'],
      'Nimbus Of Light':["Day's Resurgence"],
      'Rebuke Death':['Restorative Touch'],
      'Remote Viewing':['Read Minds'],
      'Resistant Touch':['Deflection Aura'],
      'Scythe Of Evil':['Whispering Evil'],
      'Speak With Animals':['Eyes Of The Hawk', "Predator's Grace"],
      'Spell Rune':['Rune Shift', 'Warding Rune'],
      'Staff Of Order':['Aura Of Menace'],
      'Storm Burst':['Untouched By The Seasons'],
      'Strength Surge (Cleric)':['Ferocious Strike'],
      "Sun's Blessing":['Blinding Flash'],
      'Touch Of Chaos':["Elysium's Call", 'Fury Of The Abyss'],
      'Touch Of Darkness':['Night Hunter'],
      'Touch Of Evil':['Fury Of The Abyss', "Hell's Corruption"],
      'Touch Of Glory':['Honor Bound'],
      'Touch Of Good':["Elysium's Call"],
      'Touch Of Law':["Hell's Corruption", 'Command'],
      'Unity':['Guarded Hearth'],
      'Vision Of Madness':['Insane Focus', 'Fearful Touch'],
      'Ward Against Death':['Speak With Dead'],
      'Weapon Master':['Wounding Blade'],
      'Wooden Fist':['Enlarge'],
    };

    // Defense
    rules.defineRule('saveNotes.defenseSubdomain',
      'levels.Cleric', '=', '1 + Math.floor(source / 5)'
    );

    // Feather
    rules.defineRule('skillNotes.eyesOfTheHawk',
      'casterLevels.Feather', '=', 'Math.max(Math.floor(source / 2), 1)'
    );

    // Memory
    for(let s in rules.getChoices('skills'))
      if(s.startsWith('Knowledge'))
        rules.defineRule
          ('classSkills.' + s, 'skillNotes.memorySubdomain', '=', '1');

    // Purity
    rules.defineRule('saveNotes.puritySubdomain',
      'levels.Cleric', '=', '1 + Math.floor(source / 5)'
    );

    // Rage
    rules.defineRule('clericRagePowerLevel',
      'features.Rage (Cleric)', '?', null,
      'casterLevels.Rage', '=', 'Math.floor(source / 2)'
    );
    rules.defineRule('ragePowerLevel', 'clericRagePowerLevel', '+=', null);
    rules.defineRule
      ('featureNotes.ragePowers', 'combatNotes.rage(Cleric).1', '+=', null);
    rules.defineRule
      ('features.Rage Powers', 'features.Rage (Cleric)', '=', null);
    // Suppress validation notes for barbarian powers
    let allSelectables = rules.getChoices('selectableFeatures');
    let powers = QuilvynUtils.getKeys(allSelectables).filter(x => x.startsWith('Barbarian') && !allSelectables[x].includes('Archetype')).map(x => x.replace('Barbarian - ', ''));
    powers.forEach(p => {
      let matchInfo =
        Pathfinder.CLASSES.Barbarian.match('(\\d+):' + p) ||
        PFAPG.CLASSES.Barbarian.match('(\\d+):' + p);
      let level = matchInfo ? matchInfo[1] : '2';
      let note = 'validationNotes.barbarian-' + p.replaceAll(' ', '') +
                 'SelectableFeature';
      rules.defineRule(note,
        'casterLevels.Rage', '+', 'source >= ' + level + ' ? 1 : null',
        '', 'v', '0' // Needed for multiclass Barbarian/Rage Cleric
      );
    });

    // Thought
    for(let s in rules.getChoices('skills'))
      if(s.startsWith('Knowledge'))
        rules.defineRule
          ('classSkills.' + s, 'skillNotes.thoughtSubdomain', '=', '1');

  } else if(name == 'Druid') {

    featureReplacements = {
      'A Thousand Faces':[
        'Deep Diver', 'Flurry Form', 'Plaguebearer', 'Dunemeld',
        'Verdant Sentinel', 'Mountain Stone', 'Evasion', 'Slippery',
        'Totemic Summons'
      ],
      'Nature Sense':['Cavesense'],
      "Resist Nature's Lure":[
        "Resist Ocean's Fury", 'Arctic Endurance', 'Miasma',
        'Resist Subterranean Corruption', 'Desert Endurance',
        'Torrid Endurance', 'Spire Walker', 'Savanna Ambush', 'Pond Scum',
        'Resist Temptation'
      ],
      'Spontaneous Casting (Druid)':['Spontaneous Casting (Urban Druid)'],
      'Trackless Step':[
        // Easier to list Blight/Swamp Druid rather than their features
        'Natural Swimmer', 'Icewalking', 'Blight Druid', 'Lightfoot',
        'Sandwalker', 'Jungle Druid', 'Sure-Footed (Druid)',
        'Run Like The Wind', 'Swamp Strider', 'Lorekeeper'
      ],
      'Venom Immunity':[
        'Seaborn', 'Snowcaster', 'Blightblooded', 'Shaded Vision',
        'Mountain Stance', 'Canny Charger', 'Mental Strength',
        'Bonus Feat (Animal Shaman)'
      ],
      'Wild Empathy':['Vermin Empathy'],
      'Woodland Stride':[
        'Aquatic Adaptation (Druid)', 'Arctic Native', 'Tunnelrunner',
        'Desert Native', 'Mountaineer', 'Plains Traveler', 'Marshwight',
        'Lorekeeper'
      ]
    };

    rules.defineRule('classSkills.Knowledge (Geography)',
      'features.Cave Druid', '=', 'null', // recomputation trigger
      classLevel, '=', 'dict["features.Cave Druid"] ? null : 1',
    );
    rules.defineRule('druidFeatures.Woodland Stride',
      // Woodland Stride for a Jungle Druid is delayed rather than replaced
      'features.Jungle Druid', '=', 'dict["levels.Druid"]>=3 ? null : 0'
    );
    rules.defineRule('druidFeatures.A Thousand Faces',
      // Urban Druid gets ATF early
      'features.Urban Druid', '=', 'dict["levels.Druid"]>=6 ? 1 : null'
    );
    rules.defineRule('druidFeatures.Wild Shape',
      'wildShapeLevel', '?', 'source >= 4'
    );
    rules.defineRule
      ('selectableFeatureCount.Druid (Archetype)', classLevel, '=', '1');
    // Extend Nature Bond validations w/APG restrictions
    rules.defineRule('validationNotes.druid-AnimalCompanionSelectableFeature',
      'druidFeatures.Blight Druid', '+', '-1',
      'druidFeatures.Urban Druid', '+', '-1'
    );
    rules.defineRule('validationNotes.druid-AirDomainSelectableFeature',
      'druidFeatures.Cave Druid', '+', '-1',
      'druidFeatures.Urban Druid', '+', '-1',
      'druidFeature.Animal Shaman', '+', '-1',
      'druidFeatures.Eagle Totem', '+', '1'
    );
    rules.defineRule('validationNotes.druid-AnimalDomainSelectableFeature',
      'druidFeatures.Urban Druid', '+', '-1'
    );
    rules.defineRule('validationNotes.druid-EarthDomainSelectableFeature',
      'druidFeatures.Urban Druid', '+', '-1',
      'druidFeature.Animal Shaman', '+', '-1',
      'druidFeatures.Bear Totem', '+', '1'
    );
    rules.defineRule('validationNotes.druid-FireDomainSelectableFeature',
      'druidFeatures.Urban Druid', '+', '-1',
      'druidFeature.Animal Shaman', '+', '-1'
    );
    rules.defineRule('validationNotes.druid-PlantDomainSelectableFeature',
      'druidFeatures.Urban Druid', '+', '-1',
      'druidFeature.Animal Shaman', '+', '-1'
    );
    rules.defineRule('validationNotes.druid-WaterDomainSelectableFeature',
      'druidFeatures.Urban Druid', '+', '-1',
      'druidFeature.Animal Shaman', '+', '-1',
      'druidFeature.Serpent Totem', '+', '1'
    );
    rules.defineRule('validationNotes.druid-WeatherDomainSelectableFeature',
      'druidFeatures.Cave Druid', '+', '-1',
      'druidFeature.Animal Shaman', '+', '-1',
      'druidFeature.Eagle Totem', '+', '1'
    );
    let allNotes = rules.getChoices('notes');
    allNotes['validationNotes.druid-AnimalCompanionSelectableFeature'] = 'Requires specific Druid archetype';
    ['Animal Companion', 'Air Domain', 'Animal Domain', 'Earth Domain',
     'Fire Domain', 'Plant Domain', 'Water Domain', 'Weather Domain'].forEach(d => {
      allNotes['validationNotes.druid-' + d.replaceAll(' ', '') + 'SelectableFeature'] =
        'Requires specific Druid archetype';
    });
    // Animal Shaman
    ['Bear', 'Eagle', 'Lion', 'Serpent', 'Wolf'].forEach(a => {
      rules.defineRule('featCount.' + a + ' Shaman',
        'features.' + a + ' Totem', '?', null,
        'featureNotes.bonusFeat(AnimalShaman)', '=', null
      );
    });
    rules.defineRule('featureNotes.bonusFeat(AnimalShaman)',
      classLevel, '=', 'Math.floor((source - 5) / 4)'
    );
    rules.defineRule('magicNotes.totemicSummons',
      'features.Bear Totem', '=', '"bears"',
      'features.Eagle Totem', '=', '"eagles, rocs, or giant eagles"',
      'features.Lion Totem', '=', '"felines"',
      'features.Serpent Totem', '=', '"snakes"',
      'features.Wolf Totem', '=', '"canines"'
    );
    rules.defineRule('selectableFeatureCount.Animal Shaman (Totem)',
      'features.Animal Shaman', '?', null,
      classLevel, '=', '1'
    );
    rules.defineRule('wildShapeLevel', 'features.Animal Shaman', '+', '-2');
    let allFeats = rules.getChoices('feats');
    ['Diehard', 'Endurance', 'Great Fortitude', 'Improved Great Fortitude',
     'Toughness'].forEach(f => {
      if(f in allFeats)
        allFeats[f] = allFeats[f].replace('Type=', 'Type="Bear Totem",');
    });
    ['Flyby Attack', 'Improved Lightning Reflexes', 'Lightning Reflexes',
     'Skill Focus (Perception)', 'Wind Stance'].forEach(f => {
      if(f in allFeats)
        allFeats[f] = allFeats[f].replace('Type=', 'Type="Eagle Totem",');
    });
    ['Dodge', 'Lunge', 'Improved Iron Will', 'Iron Will',
     'Skill Focus (Acrobatics)'].forEach(f => {
      if(f in allFeats)
        allFeats[f] = allFeats[f].replace('Type=', 'Type="Lion Totem",');
    });
    ['Combat Expertise', 'Improved Feint', 'Skill Focus (Bluff)', 'Stealthy',
     'Strike Back'].forEach(f => {
      if(f in allFeats)
        allFeats[f] = allFeats[f].replace('Type=', 'Type="Serpent Totem",');
    });
    ['Greater Trip', 'Improved Trip', 'Mobility', 'Skill Focus (Stealth)',
     'Spring Attack'].forEach(f => {
      if(f in allFeats)
        allFeats[f] = allFeats[f].replace('Type=', 'Type="Wolf Totem",');
    });
    // Aquatic Druid
    rules.defineRule('wildShapeLevel', 'features.Aquatic Druid', '+', '-2');
    // Arctic Druid
    rules.defineRule('wildShapeLevel', 'features.Arctic Druid', '+', '-2');
    // Blight Druid
    rules.defineRule('familiarMasterLevel', classLevel, '+=', null);
    // Cave Druid
    rules.defineRule('wildShapeLevel', 'features.Cave Druid', '+', '-2');
    // Desert Druid
    rules.defineRule('wildShapeLevel', 'features.Desert Druid', '+', '-2');
    // Jungle Druid
    rules.defineRule('wildShapeLevel', 'features.Jungle Druid', '+', '-2');
    // Mountain Druid
    rules.defineRule('wildShapeLevel', 'features.Mountain Druid', '+', '-2');
    // Plains Druid
    rules.defineRule('abilityNotes.runLikeTheWind.1',
      'abilityNotes.runLikeTheWind', '?', null, // Italics
      'armorWeight', '=', 'source <= 1 ? 1 : null'
    );
    rules.defineRule('speed', 'abilityNotes.runLikeTheWind.1', '+', '10');
    rules.defineRule('wildShapeLevel', 'features.Plains Druid', '+', '-2');
    // Swamp Druid
    rules.defineRule('wildShapeLevel', 'features.Swamp Druid', '+', '-2');
    // Urban Druid
    rules.defineRule('wildShapeLevel', 'features.Urban Druid', '+', '-4');

  } else if(name == 'Fighter') {

    featureReplacements = {
      'Armor Mastery':[
        'Ranged Defense', 'Penetrating Shot', 'Reversal', 'Polearm Parry',
        'Indomitable Steed', 'Shield Mastery', 'Devastating Blow',
        'Deadly Defense', 'Unstoppable Strike'
      ],
      'Armor Training':[
        // Note Rapid Attack (Mobile Fighter) kills AT3+4
        'Trick Shot (Archer)', 'Deadshot', 'Elusive', 'Phalanx Fighting',
        'Steadfast Pike', 'Armored Charger', 'Active Defense',
        'Overhand Chop', 'Defensive Flurry', 'Weapon Training (Weapon Master)'
      ],
      'Bravery':[
        'Hawkeye', 'Deceptive Strike', 'Agility', 'Stand Firm', 'Pole Fighting',
        'Steadfast Mount', 'Spark Of Life', 'Shattering Strike', 'Weapon Guard'
      ],
      'Weapon Mastery':[
        'Whirlwind Blitz', 'Shielded Fortress', 'Natural Weapon Mastery',
        'Shield Ward'
      ],
      'Weapon Training':[
        'Expert Archer', 'Crossbow Expert', 'Singleton', 'Leaping Attack',
        'Ready Pike', 'Polearm Training', 'Mounted Mettle', 'Natural Savagery',
        'Shield Fighter', 'Twin Blades', 'Reliable Strike'
      ]
    };
    // Archer
    rules.defineRule('combatNotes.expertArcher',
      classLevel, '=', 'Math.floor((source - 1) / 4)'
    );
    rules.defineRule('combatNotes.hawkeye',
      classLevel, '=', 'Math.floor((source + 2) / 4) * 5'
    );
    rules.defineRule
      ('skillNotes.hawkeye', classLevel, '=', 'Math.floor((source + 2) / 4)');
    QuilvynUtils.getKeys(rules.getChoices('weapons')).forEach(w => {
      let prefix =
        w.charAt(0).toLowerCase() + w.substring(1).replaceAll(' ', '');
      if(w.match(/\b(long|short)?bow\b/i)) {
        rules.defineRule
          (prefix + 'AttackModifier', 'combatNotes.expertArcher', '+=', null);
        rules.defineRule
          (prefix + 'DamageModifier', 'combatNotes.expertArcher', '+=', null);
        rules.defineRule(prefix + 'Range', 'combatNotes.hawkeye', '+=', null);
      }
    });
    // Crossbowman
    rules.defineRule('combatNotes.crossbowExpert',
      classLevel, '=', 'Math.floor((source - 1) / 4)'
    );
    rules.defineRule('testNotes.fighterFeatures.Safe Shot',
      'fighterFeatures.Crossbowman', '+', 'dict["levels.Fighter"]>=13?1:null'
    );
    QuilvynUtils.getKeys(rules.getChoices('weapons')).forEach(w => {
      let prefix =
        w.charAt(0).toLowerCase() + w.substring(1).replaceAll(' ', '');
      if(w.match(/\bcrossbow\b/i)) {
        rules.defineRule
          (prefix + 'AttackModifier', 'combatNotes.crossbowExpert', '+=', null);
        rules.defineRule
          (prefix + 'DamageModifier', 'combatNotes.crossbowExpert', '+=', null);
      }
    });
    // Free Hand Fighter
    rules.defineRule('armorClass', 'combatNotes.elusive.1', '+', null);
    rules.defineRule('combatNotes.elusive',
      classLevel, '=', 'Math.floor((source + 2) / 4)'
    );
    rules.defineRule('combatNotes.elusive.1',
      'armorWeight', '?', 'source=="None" || source=="Light"',
      'combatNotes.elusive', '=', null
    );
    // Mobile Fighter
    rules.defineRule
      ('skillNotes.armorTraining', 'fighterFeatures.Mobile Fighter', 'v', '2');
    // Phalanx Soldier
    rules.defineRule
      ('combatNotes.deftShield', classLevel, '=', 'source>=11 ? 2 : 1');
    rules.defineRule('combatNotes.towerShieldPenalty',
      'combatNotes.deftShield', '+', null
    );
    rules.defineRule('saveNotes.shieldedFortress.1',
      'features.Shielded Fortress', '?', null,
      'shield', '=', 'source.includes("Tower") ? 1 : null'
    );
    rules.defineRule
      ('features.Evasion', 'saveNotes.shieldedFortress', '=', null);
    rules.defineRule('features.Improved Evasion',
      'saveNotes.shieldedFortress.1', '=', null
    );
    rules.defineRule('skillNotes.armorSkillCheckPenalty',
      'skillNotes.deftShield.1', '+', '-source'
    );
    rules.defineRule
      ('skillNotes.deftShield', classLevel, '=', 'source>=11 ? 2 : 1');
    rules.defineRule('skillNotes.deftShield.1',
      'shield', '?', 'source=="Tower"',
      'skillNotes.deftShield', '=', null
    );
    // Polearm Master
    // Weapon lists from core Fighter rules and the APG gear list
    let polearms = [
     'Glaive', 'Guisarme', 'Halberd', 'Ranseur', 'Bardiche', 'Bec De Corbin',
     'Bill', 'Glaive-Guisarme', 'Lucerne Hammer', 'Mancatcher'
    ];
    let spears = [
     'Javelin', 'Lance', 'Longspear', 'Shortspear', 'Spear', 'Trident',
     'Boar Spear', 'Chain Spear'
    ];
    QuilvynUtils.getKeys(rules.getChoices('weapons')).forEach(w => {
      let prefix =
        w.charAt(0).toLowerCase() + w.substring(1).replaceAll(' ', '');
      if(polearms.includes(w) || spears.includes(w)) {
        rules.defineRule
          (prefix+'AttackModifier', 'combatNotes.polearmTraining', '+=', null);
        rules.defineRule
          (prefix+'DamageModifier', 'combatNotes.polearmTraining', '+=', null);
      }
    });
    rules.defineRule('combatNotes.polearmTraining',
      classLevel, '=', 'Math.floor((source - 1) / 4)'
    );
    // Roughrider
    rules.defineRule('skillNotes.armoredCharger.1',
      'features.Armored Charger', '?', null,
      'skillNotes.armorSkillCheckPenalty', '=', null,
      'skillNotes.armoredCharger', '+', 'null' // italics no-op
    );
    rules.defineRule
      ('skillModifier.Ride', 'skillNotes.armoredCharger.1', '+', null);
    // Savage Warrior
    // Shielded Fighter
    rules.defineRule('armorClassTouch', 'combatNotes.shieldWard', '+', null);
    rules.defineRule('combatNotes.shieldMastery.1',
      'combatNotes.shieldMastery', '?', null,
      'shield', '=', 'source=="None" ? null : 5'
    );
    rules.defineRule
      ('combatNotes.shieldWard', 'armorClassShieldModifier', '=', null);
    rules.defineRule('combatNotes.shieldWard.1',
      // Test note instead of feature for italics
      'combatNotes.shieldWard', '?', null,
      'shield', '=', 'source=="None" ? null : 1'
    );
    rules.defineRule
      ('damageReduction.-', 'combatNotes.shieldMastery.1', '+=', null);
    rules.defineRule('features.Evasion', 'combatNotes.shieldWard.1', '=', null);
    rules.defineRule
      ('saveNotes.shieldWard', 'combatNotes.shieldWard', '=', null);
    // Two-Handed Fighter
    rules.defineRule('combatNotes.greaterPowerAttack',
      'baseAttack', '=', 'Math.floor((source + 4) / 4) * 4'
    );
    // Two-Weapon Warrior
    // Weapon Master
    // Kill note for core Cleric feature of the same name
    rules.defineRule
      ('combatNotes.weaponMaster', 'clericFeatures.War Domain', '?', null);

  } else if(name == 'Monk') {

    featureReplacements = {
      'Abundant Step':['Slow Time', 'Touch Of Surrender'],
      'Diamond Body':[
        'Drunken Courage', 'Life From A Stone', 'Mystic Visions', 'Ki Weapons',
        'Ki Sacrifice', 'Trick Shot (Zen Archer)'
      ],
      'Diamond Soul':[
        'Drunken Resilience', 'Sipping Demon', 'Mystic Prescience'
      ],
      'Empty Body':['Firewater Breath', 'Mystic Persistence'],
      'Evasion':['Iron Monk', 'Adamantine Monk', 'Way Of The Bow'],
      'High Jump':['Iron Limb Defense'],
      'Improved Evasion':['Adamantine Monk', 'Reflexive Shot', 'Weapon Adept'],
      'Maneuver Training':['Zen Archery'],
      'Perfect Self':['Immortality', 'True Sacrifice', 'Pure Power'],
      'Purity Of Body':[
        'Drunken Strength', 'Steal Ki', 'Mystic Insight', 'Ki Weapons',
        'Ki Arrows'
      ],
      'Quivering Palm':['Ki Sacrifice', 'Touch Of Peace'],
      'Slow Fall':['Bastion Stance'],
      'Still Mind':[
        'Drunken Ki', 'Ki Mystic', 'Versatile Improvisation',
        'Point-Blank Master'
      ],
      'Stunning Fist':[
        'Punishing Kick', 'Elemental Fist', 'Touch Of Serenity',
        'Perfect Strike'
      ],
      'Timeless Body':['Aspect Master', 'Uncanny Initiative'],
      'Tongue Of The Sun And Moon':[
        'Learned Master', 'Vow Of Silence', 'Ki Focus Bow'
      ],
      'Wholeness Of Body':['Life Funnel', 'Ancient Healing Hand']
    };
    rules.defineRule
      ('monkFeatures.Condition Fist', 'monkHasStunningFist', '?', null);
    rules.defineRule('monkFeatures.Weapon Proficiency (Club; Dagger; Handaxe; Heavy Crossbow; Javelin; Kama; Light Crossbow; Nunchaku; Quarterstaff; Sai; Shortspear; Short Sword; Shuriken; Siangham; Sling; Spear)',
      'monkHasWeaponProficiency', '?', null
    );
    // Drunken Master
    // Hungry Ghost Monk
    // Ki Mystic
    rules.defineRule
      ('combatNotes.mysticPrescience', classLevel, '=', 'source<20 ? 2 : 4');
    rules.defineRule('combatNotes.kiPool',
      'combatNotes.kiMystic', '=', 'dict["levels.Monk"]==3 ? dict.wisdomModifier : null'
    );
    rules.defineRule('features.Ki Pool',
      'features.Ki Mystic', '=', 'dict["levels.Monk"]==3 ? 1 : null'
    );
    // Monk Of The Empty Hand
    rules.defineRule('monkHasWeaponProficiency',
      classLevel, '=', '1',
      'combatNotes.monkOfTheEmptyHand', '=', '0'
    );
    // TODO: why is this not generated automatically?
    rules.defineRule('weaponProficiency.Shuriken',
      'monkFeatures.Weapon Proficiency (Shuriken)', '=', '1'
    );
    // Monk Of The Four Winds
    rules.defineRule('selectableFeatureCount.Monk (Aspect)',
      'featureNotes.aspectMaster', '=', null
    );
    // Monk Of The Healing Hand
    // Monk Of The Lotus
    rules.defineRule('skillNotes.learnedMaster.1',
      'features.Learned Master', '?', null,
      'wisdomModifier', '=', null,
      'intelligenceModifier', '+', '-source'
    );
    QuilvynUtils.getKeys(rules.getChoices('skills')).forEach(skill => {
      if(skill == 'Linguistics' || skill.startsWith('Knowledge'))
        rules.defineRule
          ('skillModifier.' + skill, 'skillNotes.learnedMaster.1', '+', null);
    });
    // Monk Of The Sacred Mountain
    rules.defineRule('features.Toughness', 'featureNotes.ironMonk', '=', '1');
    rules.defineRule('combatNotes.adamantineMonk',
      classLevel, '=', 'Math.floor((source - 6) / 3)'
    );
    rules.defineRule
      ('damageReduction.-', 'combatNotes.adamantineMonk', '+=', null);
    // Weapon Adept
    // WA delays Evasion to level 9
    rules.defineRule('monkHasEvasion',
      'features.Weapon Adept', '=', 'dict["levels.Monk"]<9 ? 0 : null'
    );
    rules.defineRule('featCounts.General',
      'featureNotes.wayOfTheWeaponMaster', '+=', '1',
      'featureNotes.wayOfTheWeaponMaster.1', '+', 'source.includes("+1") ? 1 : null'
    );
    rules.defineRule('featureNotes.wayOfTheWeaponMaster.1',
      'features.Way Of The Weapon Master', '?', null,
      classLevel, '=', 'source>=6 ? "/+1 General Feat (Weapon Specialization with the same weapon)" : ""'
    );
    // Zen Archer
    rules.defineRule('combatNotes.zenArchery',
      'wisdomModifier', '=', null,
      'dexterityModifier', '+', '-source'
    );
    rules.defineRule('featCounts.General',
      'featureNotes.wayOfTheBow', '+', '1',
      'featureNotes.wayOfTheBow.1', '+', 'source.includes("+1") ? 1 : null'
    );
    rules.defineRule('featureNotes.wayOfTheBow.1',
      'features.Way Of The Bow', '?', null,
      classLevel, '=', 'source>=10 ? "/+1 General Feat (Weapon Specialization with the same weapon)" : ""'
    );
    rules.defineRule
      ('features.Point-Blank Shot', 'featureNotes.pointBlankMaster', '=', '1');
    ['Composite Longbow','Composite Shortbow','Longbow','Shortbow'].forEach(w=>{
      rules.defineRule
        ('weaponProficiency.' + w, 'combatNotes.zenArcher', '=', '1');
      rules.defineRule(w.charAt(0).toLowerCase() + w.substring(1).replaceAll(' ', '') + 'AttackModifier',
        'combatNotes.zenArchery', '+', null
      );
    });
    rules.defineRule('validationNotes.weaponSpecialization(CompositeLongbow)',
      classLevel, '*', 'source<6 ? null : 0'
    );
    rules.defineRule('validationNotes.weaponSpecialization(CompositeShortbow)',
      classLevel, '*', 'source<6 ? null : 0'
    );
    rules.defineRule('validationNotes.weaponSpecialization(Longbow)',
      classLevel, '*', 'source<6 ? null : 0'
    );
    rules.defineRule('validationNotes.weaponSpecialization(Shortbow)',
      classLevel, '*', 'source<6 ? null : 0'
    );
    // Disallow certain monk bonus feats unavailable to Zen Archer archetype
    ['Catch Off-Guard', 'Improved Grapple', 'Scorpion Style', 'Throw Anything',
     "Gorgon's Fist", 'Improved Bull Rush', 'Improved Disarm', 'Improved Feint',
     'Improved Trip', "Medusa's Wrath", 'Spring Attack'].forEach(s => {
      let allNotes = rules.getChoices('notes');
      let note =
        'validationNotes.monk-' + s.replaceAll(' ', '') + 'SelectableFeature';
      if(!(note in allNotes)) {
        console.log('Cannot find note ' + note);
      } else {
        rules.defineRule(note, 'features.Zen Archer', '+', '-1');
        allNotes[note] += ' and not Zen Archer';
      }
    });

  } else if(name == 'Paladin') {

    featureReplacements = {
      'Aura Of Faith':['Shining Light'],
      'Aura Of Justice':[
        'Aura Of Healing', "Knight's Charge", 'Undead Annihilation'
      ],
      'Aura Of Resolve':['Call Celestial Ally', 'Aura Of Life'],
      'Channel Positive Energy':[
        'Channel Positive Energy (Hospitaler)'
      ],
      'Divine Health':['Skilled Rider'],
      'Mercy':['Shared Defense']
    };
    rules.defineRule('paladinHasSpells',
      classLevel, '=', '1',
      'paladinFeatures.Power Of Faith', '=', '0'
    );
    rules.defineRule('casterLevels.Domain', 'paladinDomainLevel', '^=', null);
    rules.defineRule('casterLevels.Paladin', 'paladinHasSpells', '?', null);
    rules.defineRule('spellSlotLevel.Paladin', 'paladinHasSpells', '?', null);
    for(let s in rules.getChoices('selectableFeatures')) {
      if(s.match(/Paladin - .* Domain/)) {
        let domain = s.replace('Paladin - ', '').replace(' Domain', '');
        rules.defineRule('paladinDomainLevels.' + domain,
          'paladinFeatures.' + domain + ' Domain', '?', null,
          'levels.Paladin', '=', 'source>=4 ? source - 3 : null'
        );
        rules.defineRule('casterLevels.' + domain,
          'paladinDomainLevels.' + domain, '^=', null
        );
        rules.defineRule
          ('paladinDomainLevel', 'paladinDomainLevels.' + domain, '^=', null);
      }
    }
    for(let level = 1; level <= 4; level++) {
      rules.defineRule('spellSlots.Domain' + level,
        'paladinDomainLevel', '+=', 'source>=' + (level * 3 + 1) + ' ? 1 : null'
      );
    }

    rules.defineRule
      ('selectableFeatureCount.Paladin (Mercy)', 'paladinHasMercy', '?', null);
    rules.defineRule('selectableFeatureCount.Paladin (Domain)',
      'featureNotes.domain(Paladin)', '=', '1'
    );

    // Divine Defender
    // Hospitaler
    rules.defineRule('channelLevel', 'paladinFeatures.Hospitaler', '+', '-3');
    rules.defineRule('combatNotes.smiteEvil',
      'paladinFeatures.Hospitaler', 'v', 'Math.floor((dict["levels.Paladin"] + 5) / 6)'
    );
    // Sacred Servant
    rules.defineRule('combatNotes.smiteEvil',
      'paladinFeatures.Sacred Servant', 'v', 'Math.floor((dict["levels.Paladin"] + 5) / 6)'
    );
    // Shining Knight
    rules.defineRule('animalCompanionStats.Save Fort',
      'companionNotes.skilledRider', '+', null
    );
    rules.defineRule('animalCompanionStats.Save Ref',
      'companionNotes.skilledRider', '+', null
    );
    rules.defineRule('animalCompanionStats.Save Will',
      'companionNotes.skilledRider', '+', null
    );
    rules.defineRule('companionNotes.shiningKnight',
      'paladinFeatures.Divine Bond', '?', null
    );
    rules.defineRule
      ('companionNotes.skilledRider', 'charismaModifier', '=', null);
    rules.defineRule
      ('skillModifier.Ride', 'skillNotes.skilledRider.1', '+', null);
    rules.defineRule('skillNotes.skilledRider.1',
      'skillNotes.skilledRider', '?', null, // Italics
      'skillNotes.armorSkillCheckPenalty', '=', '-source'
    );
    // Undead Scourge
    rules.defineRule('combatNotes.smiteEvil.1',
      'paladinFeatures.Undead Scourge', '=', '"undead"'
    );
    rules.defineRule('combatNotes.smiteEvil.2',
      'features.Smite Evil', '?', null,
      '', '=', '"each"'
    );
    // Warrior Of The Holy Light
    rules.defineRule
      ('magicNotes.layOnHands.1', 'magicNotes.powerOfFaith', '+', null);

  } else if(name == 'Antipaladin') {

    rules.defineRule
      ('channelLevel', classLevel, '+=', 'source>=4 ? source : null');
    rules.defineRule('damageReduction.good',
      'combatNotes.auraOfDepravity', '^=', '5',
      'combatNotes.unholyChampion', '^=', '10'
    );
    rules.defineRule
      ('featureNotes.cruelty', classLevel, '=', 'Math.floor(source / 3)');
    rules.defineRule
      ('features.Channel Energy', 'features.Channel Negative Energy', '=', '1');
    rules.defineRule('magicNotes.touchOfCorruption',
      classLevel, '=', 'Math.floor(source / 2)'
    );
    rules.defineRule('magicNotes.touchOfCorruption.1',
      classLevel, '=', 'Math.floor(source / 2)',
      'charismaModifier', '+', null,
      'magicNotes.extraChannel', '+', '4',
      'magicNotes.extraLayOnHands', '+', null
    );
    rules.defineRule('saveNotes.unholyResilience',
      'charismaModifier', '=', 'Math.max(source, 0)'
    );
    rules.defineRule('selectableFeatureCount.Antipaladin (Fiendish Boon)',
      'featureNotes.fiendishBoon', '=', '1'
    );
    rules.defineRule('selectableFeatureCount.Antipaladin (Cruelty)',
      'featureNotes.cruelty', '=', null
    );
    let cruelties =
      QuilvynUtils.getKeys(rules.getChoices('selectableFeatures'), /Cruelty/).map(x => x.replace(/^.*Cruelty/, 'Cruelty'));
    let details = {
      'Cruelty (Blinded)':' for %{' + classLevel + '} rd',
      'Cruelty (Cursed)':' as <i>Bestow Curse</i>',
      'Cruelty (Dazed)':' for 1 rd',
      'Cruelty (Diseased)':' as <i>Contagion</i>',
      'Cruelty (Deafened)':' for %{' + classLevel + '} rd',
      'Cruelty (Frightened)':' for %{' + classLevel + '//2} rd',
      'Cruelty (Nauseated)':' for %{' + classLevel + '//3} rd',
      'Cruelty (Paralyzed)':' for 1 rd',
      'Cruelty (Poisoned)':' as <i>Poison</i>',
      'Cruelty (Shaken)':' for %{' + classLevel + '} rd',
      'Cruelty (Sickened)':' for %{' + classLevel + '} rd',
      'Cruelty (Staggered)':' for %{' + classLevel + '//2} rd',
      'Cruelty (Stunned)':' for %{' + classLevel + '//4} rd'
    };
    // Rule used only for its side-effect
    rules.defineRule('magicNotes.cruelty',
      classLevel, '=', '(Pathfinder.crueltiesTaken=[]) ? null : null'
    );
    for(let i = 0; i < cruelties.length; i++) {
      let cruelty = cruelties[i];
      rules.defineRule('magicNotes.cruelty',
        'antipaladinFeatures.' + cruelty, '=', 'Pathfinder.crueltiesTaken.push("' + cruelty.replace(/Cruelty..|.$/g, '').toLowerCase() + (details[cruelty] || '') + '") ? Pathfinder.crueltiesTaken.join(", ") : ""'
      );
    }

  } else if(name == 'Ranger') {

    featureReplacements = {
      'Camouflage':[
        'Strong Bond', 'Dual Form Shifter', 'Wisdom Of The Spirits', 'Blend In',
        // Presume losing Favored Terrain implies losing Camouflage
        'Adaptation'
      ],
      'Evasion':["Ranger's Luck"],
      'Endurance':['Trapfinding'],
      'Favored Enemy':["Ranger's Focus"],
      'Favored Terrain':[
        'Adaptation', "Shifter's Blessing", 'Favored Community'
      ],
      'Hide In Plain Sight':['Spiritual Bond', 'Invisibility Trick'],
      "Hunter's Bond":[
        // Easier to list Beast Master rather than its feature
        'Beast Master', 'Terrain Bond', 'Mounted Bond', 'Spirit Bond'
      ],
      'Improved Evasion':["Improved Ranger's Luck"],
      'Improved Quarry':['Inspired Moment'],
        // Presume losing Favored Enemy implies losing Master Hunter
      'Master Hunter':['Master Shifter', "Ranger's Focus"],
      'Quarry':['Inspired Moment'],
      'Woodland Stride':['Push Through']
    };
    rules.defineRule('rangerHasSpells',
      classLevel, '=', '1',
      "rangerFeatures.Hunter's Tricks", '=', '0'
    );
    rules.defineRule('casterLevels.Ranger', 'rangerHasSpells', '?', null);
    rules.defineRule('spellSlotLevel.Ranger', 'rangerHasSpells', '?', null);
    ['Archery', 'Crossbow', 'Mounted Combat', 'Natural Weapon',
     'Two-Handed Weapon', 'Two-Weapon', 'Weapon And Shield'].forEach(cs => {
      rules.defineRule('selectableFeatureCount.Ranger (' + cs + ' Feat)',
        'features.Combat Style (' + cs + ')', '?', null,
        classLevel, '=', 'source>=2 ? Math.floor((source + 2) / 4) : null'
      );
    });
    rules.defineRule("selectableFeatureCount.Ranger (Hunter's Bond)",
      'rangerHasHuntersBond', '?', null
    );
    // Handle new combat style selectables that duplicate those of core styles
    let allSelectables = rules.getChoices('selectableFeatures');
    ['Precise Shot', 'Improved Precise Shot', 'Pinpoint Targeting',
     'Shot On The Run'].forEach(f => {
      let entry = 'Ranger - ' + f;
      if(entry in allSelectables)
        allSelectables[entry] =
          allSelectables[entry].replace('Type=', 'Type="Ranger (Crossbow Feat)",');
    });
    ['Improved Shield Bash', 'Two-Weapon Fighting'].forEach(f => {
      let entry = 'Ranger - ' + f;
      if(entry in allSelectables)
        allSelectables[entry] =
          allSelectables[entry].replace('Type=', 'Type="Ranger (Weapon And Shield Feat)",');
    });

    // Beast Master
    let allSkills = rules.getChoices('skills');
    for(let s in allSkills) {
      if(['Knowledge (Dungeoneering)', 'Knowledge (Geography)', 'Spellcraft'].includes(s) || s.startsWith('Profession')) {
        rules.defineRule('classSkills.' + s,
          'features.Beast Master', '=', 'null', // recomputation trigger
          'levels.Ranger', '=', 'dict["features.Beast Master"] ? null : 1'
        );
      }
    }
    rules.defineRule
      ('classSkills.Acrobatics', 'features.Beast Master', '=', '1');
    rules.defineRule
      ('classSkills.Escape Artist', 'features.Beast Master', '=', '1');
    ['Archery', 'Crossbow', 'Mounted Combat', 'Natural Weapon',
     'Two-Handed Weapon', 'Two-Weapon', 'Weapon And Shield'].forEach(cs => {
      rules.defineRule('selectableFeatureCount.Ranger (' + cs + ' Feat)',
        'features.Improved Empathic Link', '+', '-1'
      );
    });
    rules.defineRule('beastMasterLevel',
      'rangerFeatures.Beast Master', '?', null,
      classLevel, '=', null
    );
    rules.defineRule
      ('companionRangerLevel', 'companionNotes.strongBond', '+', '3');
    rules.defineRule('rangerFeatures.Animal Companion',
      'beastMasterLevel', '=', 'source>=4 ? 1 : null'
    );
    // Guide
    // Horse Lord
    rules.defineRule('rangerFeatures.Animal Companion',
      'companionNotes.mountedBond', '=', '1'
    );
    // Shapeshifter
    rules.defineRule
      ('abilityNotes.formOfTheDragon', 'featureNotes.masterShifter', '?', null);
    rules.defineRule
      ('abilityNotes.formOfTheEagle', 'featureNotes.masterShifter', '?', null);
    rules.defineRule("featureNotes.shifter'sBlessing",
      'levels.Ranger', '=', 'Math.floor((source + 2) / 5)'
    );
    rules.defineRule("selectableFeatureCount.Ranger (Shifter's Blessing)",
      "featureNotes.shifter'sBlessing", '=', null
    );
    // Skirmisher
    rules.defineRule("featureNotes.hunter'sTricks",
      classLevel, '=', 'Math.floor((source - 3) / 2)'
    );
    rules.defineRule("selectableFeatureCount.Ranger (Hunter's Trick)",
      "featureNotes.hunter'sTricks", '=', null
    );
    // Urban Ranger
    rules.defineRule
      ('skillNotes.trapfinding', classLevel, '+=', 'Math.floor(source / 2)');
    ['Handle Animal', 'Knowledge (Nature)'].forEach(s => {
      rules.defineRule('classSkills.' + s,
        'features.Urban Ranger', '=', 'null', // recomputation trigger
        'levels.Ranger', '=', 'dict["features.Urban Ranger"] ? null : 1'
      );
    });
    rules.defineRule
      ('classSkills.Disable Device', 'features.Urban Ranger', '=', '1');
    rules.defineRule
      ('classSkills.Knowledge (Local)', 'features.Urban Ranger', '=', '1');
    rules.defineRule('combatNotes.favoredCommunity',
      classLevel, '+=', 'Math.floor((source + 2) / 5)'
    );
    rules.defineRule('skillNotes.favoredCommunity',
      classLevel, '+=', 'Math.floor((source + 2) / 5)'
    );

  } else if(name == 'Rogue') {

    featureReplacements = {
      'Improved Uncanny Dodge':['Distraction', 'Skirmisher', 'Trap Master'],
      'Trapfinding':[
        // Easier to list Poisoner rather than its feature
        'Expert Acrobat', 'Measure The Mark', 'Follow Up', 'Poisoner',
        "Bravado's Blade", 'Accuracy', 'Skilled Liar', 'Martial Training',
        'Frightening'
      ],
      'Trap Sense':[
        'Second Chance (Rogue)', 'Stab And Grab', 'Master Poisoner',
        // Easier to list Spy rather than its feature
        "Rake's Smile", 'Deadly Range', 'Spy', 'Daring', 'Brutal Beating'
      ],
      'Uncanny Dodge':["Scout's Charge", 'Careful Disarm']
    };
    ['Improved Uncanny Dodge', 'Trapfinding', 'Trap Sense',
     'Uncanny Dodge'].forEach(f => {
      rules.defineRule
        ('rogueFeatures.' + f, 'rogueHas' + f.replaceAll(/ /g, ''), '?', null);
    });
    rules.defineRule('skillNotes.guilefulPolyglot',
      '', '=', '2',
      'skills.Linguistics', '+', '2'
    );
    // Acrobat
    rules.defineRule('skillModifier.Acrobatics',
      'skillNotes.expertAcrobat.1', '+', null,
      'skillNotes.expertAcrobat.2', '+', null
    );
    rules.defineRule
      ('skillModifier.Climb', 'skillNotes.expertAcrobat.1', '+', null);
    rules.defineRule('skillModifier.Fly',
      'skillNotes.expertAcrobat.1', '+', null,
      'skillNotes.expertAcrobat.2', '+', null
    );
    rules.defineRule('skillModifier.Sleight Of Hand',
      'skillNotes.expertAcrobat.1', '+', null
    );
    rules.defineRule
      ('skillModifier.Stealth', 'skillNotes.expertAcrobat.1', '+', null);
    rules.defineRule('skillNotes.expertAcrobat.1',
      'skillNotes.expertAcrobat', '?', null,
      'armorWeight', '?', 'source=="Light"',
      'skillNotes.armorSkillCheckPenalty', '=', '-source'
    );
    rules.defineRule('skillNotes.expertAcrobat.2',
      'skillNotes.expertAcrobat', '?', null,
      'armor', '=', 'source=="None" ? 2 : null'
    );
    // Rake
    rules.defineRule
      ("skillNotes.rake'sSmile", classLevel, '=', 'Math.floor(source / 3)');
    // Spy
    rules.defineRule('levelsUntilPoisonUse',
      'rogueFeatures.Poisoner', '=', '1',
      'rogueFeatures.Spy', '=', '3',
      classLevel, '+', '-source'
    );
    rules.defineRule
      ('rogueFeatures.Poison Use', 'levelsUntilPoisonUse', '?', 'source<=0');
    // Swashbucker
    rules.defineRule
      ('featCount.Fighter', 'featureNotes.martialTraining', '+=', '1');
    rules.defineRule
      ('skillNotes.daring', classLevel, '=', 'Math.floor(source / 3)');

  } else if(name == 'Sorcerer') {

    let allFeats = rules.getChoices('feats');
    let bloodlineFeats = {
      'Aquatic': [
        'Athletic', 'Brew Potion', 'Defensive Combat Training', 'Dodge',
        'Mobility', 'Silent Spell', 'Skill Focus (Swim)', 'Toughness'
      ],
      'Boreal': [
        'Arcane Strike', 'Diehard', 'Empower Spell', 'Endurance',
        'Power Attack', 'Skill Focus (Intimidate)', 'Toughness'
      ],
      'Deep Earth': [
        'Acrobatic Steps', 'Alertness', 'Blind-Fight', 'Forge Ring',
        'Nimble Moves', 'Skill Focus (Perception)', 'Stealthy', 'Still Spell'
      ],
      'Dreamspun': [
        'Alertness', 'Blind-Fight', 'Combat Expertise', 'Deceitful',
        'Heighten Spell', 'Improved Feint', 'Persuasive',
        'Skill Focus (Sense Motive)'
      ],
      'Protean': [
        'Agile Maneuvers', 'Defensive Combat Training', 'Enlarge Spell',
        'Great Fortitude', 'Improved Great Fortitude', 'Toughness'
      ],
      'Serpentine': [
        'Combat Casting', 'Combat Reflexes', 'Deceitful', 'Deft Hands',
        'Persuasive', 'Silent Spell', 'Skill Focus (Bluff)', 'Stealthy'
      ],
      'Shadow': [
        'Acrobatic', 'Blind-Fight', 'Dodge', 'Quick Draw', 'Silent Spell',
        'Skill Focus (Stealth)', 'Stealthy', 'Weapon Finesse'
      ],
      'Starsoul': [
        'Blind-Fight', 'Craft Rod', 'Dodge', 'Endurance',
        'Improved Counterspell', 'Improved Iron Will', 'Iron Will',
        'Quicken Spell', 'Skill Focus (Perception)', 'Toughness'
      ],
      'Stormborn': [
        'Deadly Aim', 'Dodge', 'Enlarge Spell', 'Far Shot', 'Great Fortitude',
        'Point-Blank Shot', 'Skill Focus (Fly)', 'Wind Stance'
      ],
      'Verdant': [
        'Acrobatic Steps', 'Craft Staff', 'Endurance', 'Extend Spell', 'Fleet',
        'Nimble Moves', 'Skill Focus (Knowledge (Nature))', 'Toughness'
      ]
    };
    for(let f in allFeats) {
      if(f.startsWith('Exotic Weapon Proficiency'))
        bloodlineFeats.Boreal.push(f);
      else if(f.startsWith('Skill Focus (Craft'))
        bloodlineFeats.Protean.push(f);
      else if(f.startsWith('Spell Focus'))
        bloodlineFeats.Protean.push(f);
    }

    for(let s in rules.getChoices('selectableFeatures')) {
      if(!s.match(/Sorcerer - Bloodline .*/))
        continue;
      let bloodline =
        s.replace('Sorcerer - Bloodline ', '').replace(/ \(.*\)/, '');
      rules.defineRule('featCount.Bloodline ' + bloodline,
        'features.Bloodline ' + bloodline, '?', null,
        classLevel, '+=', 'source>=7 ? Math.floor((source - 1) / 6) : null'
      );
      (bloodlineFeats[bloodline] || []).forEach(f => {
        let attrs = allFeats[f];
        if(attrs == null) {
          console.log('Feat "' + f + '" undefined for bloodline ' + bloodline);
        } else {
          allFeats[f] =
            attrs.replace(/Type=/, 'Type="Bloodline ' + bloodline + '",');
        }
      });
    }

    // Bloodline Aquatic
    rules.defineRule
      ('combatNotes.aquaticAdaptation(Sorcerer)', classLevel, '?', 'source>=9');
    rules.defineRule
      ('damageReduction.Piercing', 'combatNotes.deepOne', '+=', '10');
    rules.defineRule('skillNotes.aquaticAdaptation(Sorcerer)',
      classLevel, '?', 'source>=9'
    );
    rules.defineRule('features.Blindsense', 'skillNotes.deepOne', '=', '1');
    rules.defineRule('features.Blindsight', 'skillNotes.deepOne', '=', '1');
    rules.defineRule('features.Evasion', 'skillNotes.deepOne', '=', '1');
    rules.defineRule
      ('saveNotes.aquaticAdaptation(Sorcerer)', classLevel, '?', 'source>=9');
    rules.defineRule('skillNotes.blindsense', 'skillNotes.deepOne', '^=', '60');
    rules.defineRule
      ('skillNotes.blindsight', 'skillNotes.deepOne', '^=', '120');
    // Bloodline Boreal
    rules.defineRule('magicNotes.icewalker', classLevel, '?', 'source>=9');
    rules.defineRule
      ('saveNotes.icewalker', classLevel, '=', 'source>=9 ? 10 : 5');
    // Bloodline Deep Earth
    rules.defineRule
      ('abilityNotes.earthGlide', classLevel, '=', 'source + " min"');
    rules.defineRule
      ('damageReduction.Adamantine', 'combatNotes.strengthOfStone', '+=', '10');
    rules.defineRule('skillNotes.rockseer.1',
      'features.Rockseer', '?', null,
      classLevel, '=', 'source>=9 ? "and Tremorsense features" : "feature"'
    );
    rules.defineRule('features.Stonecunning', 'skillNotes.rockseer', '=', '1');
    rules.defineRule('features.Tremorsense',
      'skillNotes.rockseer.1', '=', 'source.includes("Tremorsense") ? 1 : null'
    );
    rules.defineRule('magicNotes.rockseer', classLevel, '?', 'source>=15');
    rules.defineRule
      ('skillNotes.rockseer-1', 'race', '?', 'source.match(/Dwarf/)');
    // Bloodline Dreamspun
    rules.defineRule('combatNotes.combatPrecognition',
      classLevel, '=', 'Math.floor((source + 1) / 4)'
    );
    // Bloodline Protean
    rules.defineRule
      ('saveNotes.proteanResistances', classLevel, '=', 'source>=9 ? 10 : 5');
    // Bloodline Serpentine
    rules.defineRule
      ('combatNotes.snakeskin', classLevel, '=', 'Math.floor((source-5) / 4)');
    rules.defineRule
      ('familiarMasterLevel', 'serpentineMasterLevel', '+=', null);
    rules.defineRule
      ('features.Familiar', 'featureNotes.serpentfriend', '=', '1');
    rules.defineRule('serpentineMasterLevel',
      'featureNotes.serpentfriend', '?', null,
      classLevel, '=', 'source - 2'
    );
    rules.defineRule
      ('skillNotes.snakeskin', classLevel, '=', 'Math.floor((source - 1) / 4)');
    // Bloodline Starsoul
    rules.defineRule('featureNotes.voidwalker-1', classLevel, '?', 'source>=9');
    rules.defineRule
      ('features.Low-Light Vision', 'featureNotes.voidwalker', '=', '1');
    // Bloodline Stormborn
    rules.defineRule('skillNotes.stormchild', classLevel, '?', 'source>=9');
    rules.defineRule('features.Blindsense', 'features.Stormchild', '=', '1');
    rules.defineRule('features.Blindsight', 'features.Storm Lord', '=', '1');
    rules.defineRule
      ('skillNotes.blindsense', 'skillNotes.stormchild', '^=', '60');
    rules.defineRule
      ('skillNotes.blindsight', 'skillNotes.stormLord', '^=', '120');
    // Bloodline Verdant
    rules.defineRule('features.Tremorsense',
      'features.Rooting', '=', '1',
      'skillNotes.shepherdOfTheTrees', '=', '1'
    );

  } else if(name == 'Wizard') {

    let allSchools = rules.getChoices('schools');
    for(let s in allSchools) {
      if(!(s in PFAPG.SCHOOLS))
        continue;
      if(s.match(/^(Air|Earth|Fire|Water)$/)) {
        Pathfinder.choiceRules(rules, 'Feature',
          'School Specialization (' + s + ')',
          Pathfinder.FEATURES['School Specialization (%school)'].replaceAll('%school', s)
        );
        Pathfinder.choiceRules(rules, 'Feature',
          'School Opposition (' + s + ')',
          Pathfinder.FEATURES['School Opposition (%school)'].replaceAll('%school', s)
        );
        let oppositeSchool = {
          'Air':'Earth', 'Earth':'Air', 'Fire':'Water', 'Water':'Fire'
        };
        rules.defineRule('wizardFeatures.School Opposition (' + oppositeSchool[s] + ')',
          'wizardFeatures.School Specialization (' + s + ')', '=', '1'
        );
        rules.defineRule('features.School Opposition (' + oppositeSchool[s] + ')',
          'wizardFeatures.School Opposition (' + oppositeSchool[s] + ')', '=', '1'
        );
        for(let i = 1; i <= 9; i++) {
          rules.defineRule('spellSlots.W' + i,
            'magicNotes.schoolSpecialization(' + s + ')', '+', '1'
          );
        }
      } else {
        let baseSchool = {
          'Admixture':'Evocation', 'Banishment':'Abjuration',
          'Controller':'Enchantment', 'Counterspell':'Abjuration',
          'Creation':'Conjuration', 'Enhancement':'Transmutation',
          'Foresight':'Divination', 'Generation':'Evocation',
          'Life':'Necromancy', 'Manipulator':'Enchantment',
          'Phantasm':'Illusion', 'Scryer':'Divination',
          'Shadow':'Illusion', 'Shapechange':'Transmutation',
          'Teleportation':'Conjuration', 'Undead':'Necromancy'
        };
        rules.defineRule('wizardFeatures.School Specialization (' + baseSchool[s] + ')',
          'wizardFeatures.School Specialization (' + s + ')', '=', '1'
        );
      }
    }
    ['Acid Dart (Conjuration)', 'Aura Of Despair', 'Blinding Ray',
     'Change Shape', 'Dazing Touch (Enchantment)', 'Dimensional Steps',
     "Diviner's Fortune", 'Elemental Wall', 'Enchanting Smile',
     'Energy Absorption', 'Force Missile', 'Grave Touch (Necromancy)',
     'Intense Spells', 'Invisibility Field', 'Power Over Undead',
     'Protective Ward', 'Scrying Adept', 'Telekinetic Fist',
    ].forEach(f => {
      rules.defineRule('wizardFeatures.' + f,
        'wizardHas' + f.replaceAll(/ |'/g, ''), '?', null
      );
    });
    rules.defineRule('wizardHasAcidDart(Wizard)',
      'conjurationLevel', '=', '1',
      'wizardFeatures.Create Gear', '=', '0',
      'wizardFeatures.Shift', '=', '0'
    );
    rules.defineRule('wizardHasAuraOfDespair',
      'enchantmentLevel', '=', '1',
      'wizardFeatures.Irresistible Demand', '=', '0',
      'wizardFeatures.Shape Emotions', '=', '0'
    );
    rules.defineRule('wizardHasBlindingRay',
      'illusionLevel', '=', '1',
      'wizardFeatures.Binding Darkness', '=', '0',
      'wizardFeatures.Terror', '=', '0'
    );
    rules.defineRule('wizardHasChangeShape',
      'transmutationLevel', '=', '1',
      'wizardFeatures.Perfection Of Self', '=', '0'
    );
    rules.defineRule('wizardHasDazingTouchEnchantment',
      'enchantmentLevel', '=', '1',
      'wizardFeatures.Beguiling Touch', '=', '0'
    );
    rules.defineRule('wizardHasDimensionalSteps',
      'conjurationLevel', '=', '1',
      "wizardFeatures.Creator's Will", '=', '0'
    );
    rules.defineRule('wizardHasDivinersFortune',
      'divinationLevel', '=', '1',
      'wizardFeatures.Prescience', '=', '0',
      'wizardFeatures.Send Senses', '=', '0'
    );
    rules.defineRule('wizardHasElementalWall',
      'evocationLevel', '=', '1',
      'wizardFeatures.Elemental Manipulation', '=', '0'
    );
    rules.defineRule('wizardHasEnchantingSmile',
      'enchantmentLevel', '=', '1',
      'wizardFeatures.Force Of Will', '=', '0'
    );
    rules.defineRule('wizardHasEnergyAbsorption',
      'abjurationLevel', '=', '1',
      'wizardFeatures.Counterspell Mastery', '=', '0',
      // Easier to list this archetype rather than its feature
      'wizardFeatures.School Specialization (Banishment)', '=', '0'
    );
    rules.defineRule('wizardHasForceMissile',
      'evocationLevel', '=', '1',
      'wizardFeatures.Versatile Evocation', '=', '0',
      'wizardFeatures.Wind Servant', '=', '0'
    );
    rules.defineRule('wizardHasGraveTouch(Wizard)',
      'necromancyLevel', '=', '1',
      'wizardFeatures.Bolster', '=', '0',
      'wizardFeatures.Share Essence', '=', '0'
    );
    rules.defineRule('wizardHasIntenseSpells',
      'evocationLevel', '=', '1',
      'wizardFeatures.Lingering Evocations', '=', '0'
    );
    rules.defineRule('wizardHasInvisibilityField',
      'illusionLevel', '=', '1',
      'wizardFeatures.Bedeviling Aura', '=', '0',
      'wizardFeatures.Shadow Step', '=', '0'
    );
    rules.defineRule('wizardHasPowerOverUndead',
      'necromancyLevel', '=', '1',
      'wizardFeatures.Healing Grace', '=', '0'
    );
    rules.defineRule('wizardHasProtectiveWard',
      'abjurationLevel', '=', '1',
      'wizardFeatures.Aura Of Banishment', '=', '0',
      'wizardFeatures.Disruption', '=', '0'
    );
    rules.defineRule('wizardHasScryingAdept',
      'divinationLevel', '=', '1',
      'wizardFeatures.Foretell', '=', '0'
    );
    rules.defineRule('wizardHasTelekineticFist',
      'transmutationLevel', '=', '1',
      'wizardFeatures.Augment', '=', '0',
      'wizardFeatures.Battleshaping', '=', '0'
    );
    // Air School
    // Earth School
    // Fire School
    rules.defineRule('resistance.Fire',
      classLevel, '=', 'null', // recomputation trigger
      'saveNotes.fireSupremacy', '^=', 'dict["levels.Wizard"]>=20 ? Infinity : dict["levels.Wizard"]>=10 ? 10 : 5'
    );

  } else if(name == 'Battle Herald') {

    rules.defineRule('bannerLevel', classLevel, '+=', null);
    rules.defineRule('inspireCourageLevel', classLevel, '+=', null);
    rules.defineRule('featureNotes.inspiringCommand',
      classLevel, '=', 'Math.floor((source + 1) / 2)'
    );
    rules.defineRule('combatNotes.voiceOfAuthority', classLevel, '=', null);
    rules.defineRule('inspiringCommandBonus',
      classLevel, '+=', 'source<4 ? 1 : source<7 ? 2 : 3'
    );
    rules.defineRule('selectableFeatureCount.Battle Herald (Inspiring Command)',
      'featureNotes.inspiringCommand', '=', null
    );
    rules.defineRule('skillNotes.battleHerald', 'levels.Bard', '?', null);
    rules.defineRule('skillNotes.inspireGreatness',
      classLevel, '+=', 'Math.floor((source - 1) / 3)'
    );
    rules.defineRule
      ('tacticianLevel', 'combatNotes.voiceOfAuthority', '+', null);

  } else if(name == 'Holy Vindicator') {

    rules.defineRule('channelLevel', classLevel, '+=', null);
    rules.defineRule('magicNotes.divineCasterLevelBonus',
      classLevel, '+=', 'source - Math.floor((source + 3) / 4)'
    );

  } else if(name == 'Horizon Walker') {

    rules.defineRule('abilityNotes.armorSpeedAdjustment',
      'abilityNotes.terrainMastery(Plains)', '^', '"LightMedium".includes(dict.armorWeight) ? 0 : null'
    );
    rules.defineRule('combatNotes.favoredTerrain',
      classLevel, '+=', 'source - Math.floor(source / 3)'
    );
    rules.defineRule('combatNotes.terrainDominance',
      'featureNotes.terrainDominance', '=', null
    );
    rules.defineRule('damageReduction.Adamantine',
      'combatNotes.terrainMastery(PlaneOfEarth)', '^=', '1',
      'combatNotes.terrainDominance(Mountain)', '^=', '2'
    )
    rules.defineRule('features.Darkvision',
      'features.Terrain Dominance (Underground)', '=', '1'
    );
    rules.defineRule('featureNotes.terrainDominance',
      classLevel, '=', 'Math.floor(source / 3)'
    );
    rules.defineRule('featureNotes.terrainMastery',
      classLevel, '=', 'Math.floor(source / 2) - (source==10 ? 1 : 0)'
    );
    rules.defineRule('selectableFeatureCount.Horizon Walker (Terrain Dominance)',
      'featureNotes.terrainDominance', '+', null
    );
    rules.defineRule('selectableFeatureCount.Horizon Walker (Terrain Mastery)',
      'featureNotes.terrainMastery', '=', null
    );
    rules.defineRule('skillNotes.favoredTerrain',
      classLevel, '+=', 'source - Math.floor(source / 3)'
    );
    rules.defineRule('skillNotes.terrainDominance',
      'featureNotes.terrainDominance', '=', null
    );
    rules.defineRule
      ('skillNotes.terrainMastery', 'featureNotes.terrainMastery', '=', null);

  } else if(name == 'Master Chymist') {

    rules.defineRule
      ('casterLevels.Alchemist', 'magicNotes.extractLevelBonus', '+', null);
    rules.defineRule('combatNotes.bomb-Thrower', classLevel, '=', null);
    rules.defineRule
      ('effectiveAlchemistLevel', 'combatNotes.bomb-Thrower', '+', null);
    rules.defineRule('featureNotes.advancedMutagen',
      classLevel, '=', 'Math.floor(source / 2)'
    );
    rules.defineRule('magicNotes.extractLevelBonus',
      classLevel, '+=', 'source - 1 - Math.floor(source / 4)'
    );
    rules.defineRule('magicNotes.feralMutagen',
      'magicNotes.furiousMutagen', '+', 'null' // italics
    );
    rules.defineRule('magicNotes.mutagen',
      'magicNotes.extendedMutagen', '+', 'null' // italics
    );
    rules.defineRule('selectableFeatureCount.Master Chymist (Advanced Mutagen)',
      'featureNotes.advancedMutagen', '=', null
    );
    rules.defineRule('spellSlotLevel.Alchemist',
      'magicNotes.extractLevelBonus', '+', null
    );

  } else if(name == 'Master Spy') {

    rules.defineRule('skillNotes.artOfDeception', classLevel, '=', null);
    rules.defineRule
      ('sneakAttack', classLevel, '+=', 'Math.floor((source + 2) / 3)');

  } else if(name == 'Nature Warden') {

    let allClasses =
     Object.assign({}, rules.getChoices('levels'),
                       rules.getChoices('prestiges'),
                       rules.getChoices('nPCs'));
    for(let c in allClasses) {
      if(allClasses[c].includes('CasterLevelDivine=') &&
         allClasses[c].includes('SpellSlots=')) {
        let slots =
          allClasses[c].replace(/.*SpellSlots/, '').replace(/\s.*/, '');
        let matchInfo = slots.match(/\w+2:/g);
        if(matchInfo) {
          matchInfo.forEach(m => {
            rules.defineRule('hasLevel2DivineSpells',
              'spellSlots.' + m.replace(':', ''), '=', '1'
            );
          });
        }
      }
    }
    rules.defineRule('combatNotes.favoredTerrain',
      classLevel, '+=', 'Math.floor(source / 5)'
    );
    rules.defineRule('combatNotes.survivalist(NatureWarden)-1',
      classLevel, '?', 'source >= 10'
    );
    rules.defineRule('companionMasterLevel', classLevel, '+', null);
    rules.defineRule('companionNotes.companionBond(NatureWarden)-1',
      classLevel, '?', 'source>=5'
    );
    rules.defineRule('magicNotes.divineCasterLevelBonus',
      classLevel, '+=', 'source - Math.floor((source + 3) / 4)'
    );
    rules.defineRule('skillNotes.favoredTerrain',
      classLevel, '+=', 'Math.floor(source / 5)'
    );
    rules.defineRule('skillNotes.naturalEmpathy', classLevel, '=', null);
    rules.defineRule('weaponProficiency.Improvised',
      'combatNotes.survivalist(NatureWarden)', '=', '1'
    );

  } else if(name == 'Rage Prophet') {

    rules.defineRule('combatNotes.savageSeer', classLevel, '=', null);
    rules.defineRule('magicNotes.divineCasterLevelBonus',
      classLevel, '+=', 'source - 1 - (source>=8 ? 2 : source>=5 ? 1 : 0)'
    );

  } else if(name == 'Stalwart Defender') {

    rules.defineRule('combatNotes.armorClassBonus(StalwartDefender)',
      classLevel, '=', 'Math.floor((source + 2) / 3)'
    );
    // Can reuse barbarian DR feature, but they don't stack
    rules.defineRule('combatNotes.damageReduction',
      classLevel, '^=', 'source>=10 ? 5 : source>=7 ? 3 : source>=5 ? 1 : null'
    );
    rules.defineRule
      ('combatNotes.improvedUncannyDodge', classLevel, '+=', null);
    rules.defineRule('combatNotes.increasedDamageReduction',
      'stalwartDefenderFeatures.Increased Damage Reduction', '=', null
    );
    rules.defineRule('featureNotes.defensivePowers',
      classLevel, '=', 'Math.floor(source /2 )'
    );
    rules.defineRule('selectableFeatureCount.Stalwart Defender (Defensive Power)',
      'featureNotes.defensivePowers', '=', null
    );
    rules.defineRule
      ('uncannyDodgeSources', classLevel, '+=', 'source>=3 ? 1 : null');
    // Extend notes for rage features reused for Defensive Stance
    ['Clear Mind', 'Increased Damage Reduction', 'Internal Fortitude',
     'Unexpected Strike'].forEach(f => {
      let section =
        QuilvynUtils.getAttrValue(Pathfinder.FEATURES[f], 'Section');
      let note = section + 'Notes.' + f.charAt(0).toLowerCase() + f.substring(1).replaceAll(' ', '');
      if(note in rules.getChoices('notes'))
        rules.getChoices('notes')[note] += ' or Defensive Stance';
      else
        console.log('Cannot find note ' + note);
    });

  }

  if(featureReplacements) {
    for(let f in featureReplacements) {
      let prefix =
        name.charAt(0).toLowerCase() + name.substring(1).replaceAll(' ', '');
      let hasVar = prefix + 'Has' + f.replaceAll(/[-' ]/g, '');
      rules.defineRule(hasVar, classLevel, '=', '1');
      featureReplacements[f].forEach(r => {
        rules.defineRule(hasVar, prefix + 'Features.' + r, '=', '0');
      });
      rules.defineRule(prefix + 'Features.' + f, hasVar, '?', 'source==1');
    }
  }

};

/*
 * Defines in #rules# the rules associated with feat #name# that cannot be
 * derived directly from the attributes passed to featRules.
 */
PFAPG.featRulesExtra = function(rules, name) {
  let matchInfo;
  if(name == 'Arcane Talent') {
    rules.defineRule('spellSlots.Talent0', 'features.Arcane Talent', '=', '1');
    rules.defineRule('casterLevels.Talent',
      'spellSlots.Talent0', '?', null,
      'level', '=', null
    );
    rules.defineRule('spellDifficultyClass.Talent',
      'casterLevels.Talent', '?', null,
      'charismaModifier', '=', '10 + source'
    );
  } else if(name == 'Aspect Of The Beast (Claws Of The Beast)') {
    rules.defineRule('features.Weapon Proficiency (Claws)',
      'combatNotes.aspectOfTheBeast(ClawsOfTheBeast)', '=', '1'
    );
    rules.defineRule('weapons.Claws',
      'combatNotes.aspectOfTheBeast(ClawsOfTheBeast)', '=', '1'
    );
    Pathfinder.weaponRules
      (rules, 'Claws', 'Unarmed', 'Unarmed', 'd4', 20, 2, null, ['Natural']);
  } else if(name == 'Aspect Of The Beast (Night Senses)') {
    rules.defineRule('featureNotes.aspectOfTheBeast(NightSenses)',
      '', '=', '"Can see double the normal distance in poor light"',
      'features.Low-Light Vision', '=', '"R30\' Has black and white vision in complete darkness"',
      'features.Darkvision', '=', '"+30\' Darkvision"'
    );
  } else if(name == 'Breadth Of Experience') {
    QuilvynUtils.getKeys(rules.getChoices('skills')).forEach(s => {
      if(s.startsWith('Knowledge') || s.startsWith('Profession'))
        rules.defineRule
          ('skillModifier.' + s, 'skillNotes.breadthOfExperience', '+', '2');
    });
  } else if(name == 'Extra Bombs') {
    rules.defineRule('combatNotes.bomb', 'combatNotes.extraBombs', '+', null);
    rules.defineRule
      ('combatNotes.extraBombs', 'feats.Extra Bombs', '=', '2 * source');
  } else if(name == 'Extra Discovery') {
    rules.defineRule
      ('featureNotes.discovery', 'featureNotes.extraDiscovery', '+', null);
    rules.defineRule
      ('featureNotes.extraDiscovery', 'feats.Extra Discovery', '=', null);
  } else if(name == 'Extra Hex') {
    rules.defineRule('featureNotes.extraHex', 'feats.Extra Hex', '=', null);
    rules.defineRule('featureNotes.hex', 'featureNotes.extraHex', '+', null);
  } else if(name == 'Extra Rage Power') {
    rules.defineRule
      ('featureNotes.extraRagePower', 'feats.Extra Rage Power', '=', null);
    rules.defineRule
      ('featureNotes.ragePowers', 'featureNotes.extraRagePower', '+', null);
  } else if(name == 'Extra Revelation') {
    rules.defineRule
      ('featureNotes.extraRevelation', 'feats.Extra Revelation', '=', null);
    rules.defineRule
      ('featureNotes.revelation', 'featureNotes.extraRevelation', '+', null);
  } else if(name == 'Extra Rogue Talent') {
    rules.defineRule
      ('featureNotes.extraRogueTalent', 'feats.Extra Rogue Talent', '=', null);
    rules.defineRule
      ('featureNotes.rogueTalents', 'featureNotes.extraRogueTalent', '+', null);
  } else if(name == 'Improved Stonecunning') {
    rules.defineRule
      ('skillNotes.stonecunning', 'skillNotes.improvedStonecunning', '+', '2');
  } else if(name == 'Keen Scent') {
    rules.defineRule('features.Scent', 'skillNotes.keenScent', '=', '1');
  } else if(name == 'Minor Spell Expertise') {
    rules.defineRule('magicNotes.minorSpellExpertise',
      'feats.Minor Spell Expertise', '=', null
    );
  } else if(name == 'Mounted Shield') {
    rules.defineRule('combatNotes.mountedShield',
      'shield', '=', 'source=="None" ? 0 : source.match(/Heavy/) ? 2 : source.match(/Tower/) ? 4 : 1',
      'combatNotes.shieldFocus', '+', '1',
      'combatNotes.greaterShieldFocus', '+', '1'
    );
  } else if(name == 'Point-Blank Master') {
    let allWeapons = rules.getChoices('weapons');
    for(let w in allWeapons)
      if(allWeapons[w].includes('Category=Ranged'))
        rules.defineRule('rangedWeaponSpecialization',
          'features.Weapon Specialization (' + w + ')', '+=', '1'
        );
  } else if(name == 'Practiced Tactician') {
    rules.defineRule('combatNotes.practicedTactician',
      'feats.Practiced Tactician', '=', null
    );
    rules.defineRule('combatNotes.tactician',
      'combatNotes.practicedTactician', '+', 'null' // italics
    );
  } else if(name == 'Preferred Spell') {
    rules.defineRule
      ('magicNotes.preferredSpell', 'feats.Preferred Spell', '=', null);
  } else if(name == 'Razortusk') {
    rules.defineRule
      ('features.Weapon Proficiency (Bite)', 'combatNotes.razortusk', '=', '1');
    rules.defineRule('weapons.Bite', 'combatNotes.razortusk', '=', '1');
    Pathfinder.weaponRules
      (rules, 'Bite', 'Unarmed', 'Unarmed', 'd4', 20, 2, null, ['Natural']);
  } else if(name == 'Sharp Senses') {
    rules.defineRule
      ('skillNotes.keenSenses', 'skillNotes.sharpSenses', '+', '2');
  } else if((matchInfo = name.match(/^Shield Specialization .(.*)./)) != null) {
    rules.defineRule('combatNotes.shieldSpecialization(' + matchInfo[1] + ')',
      'shield', '=', 'source=="None" ? 0 : source.match(/Heavy/) ? 2 : source.match(/Tower/) ? 4 : 1',
      'features.Shield Focus', '+', '1',
      'features.Greater Shield Focus', '+', '1'
    );
  }
};

/*
 * Defines in #rules# the rules associated with race #name# that cannot be
 * derived directly from the attributes passed to raceRules.
 */
PFAPG.raceRulesExtra = function(rules, name) {
  let alternateRacialTraits = []; // core trait listed first in each group
  let prefix =
    name.charAt(0).toLowerCase() + name.substring(1).replaceAll(' ', '');
  if(name == 'Half-Elf') {
    alternateRacialTraits = [
      ['Adaptability', 'Ancestral Arms', 'Dual Minded', 'Integrated',
       'Sociable (Half-Elf)', 'Water Child'],
      ['Multitalented', 'Arcane Training', 'Water Child']
    ];
    rules.defineRule('selectableFeatureCount.Half-Elf (Racial Trait)',
      'half-ElfFeatures.Water Child', '+', '-1'
    );
  } else if(name == 'Half-Orc') {
    alternateRacialTraits = [
      ['Weapon Familiarity (Orc Double Axe)', 'Chain Fighter'],
      ['Intimidating', 'Cavewight', 'Plagueborn', 'Rock Climber', 'Scavenger'],
      ['Orc Ferocity', 'Beastmaster', 'Bestial', 'Gatecrasher', 'Plagueborn',
       'Sacred Tattoo', 'Toothy']
    ];
    rules.defineRule('features.Weapon Familiarity (Dire Flail)',
      'featureNotes.chainFighter', '=', '1'
    );
    rules.defineRule('features.Weapon Familiarity (Net)',
      'featureNotes.beastmaster', '=', '1'
    );
    rules.defineRule('features.Weapon Familiarity (Spiked Chain)',
      'featureNotes.chainFighter', '=', '1'
    );
    rules.defineRule('features.Weapon Familiarity (Whip)',
      'featureNotes.beastmaster', '=', '1'
    );
    rules.defineRule('features.Weapon Proficiency (Flail)',
      'featureNotes.chainFighter', '=', '1'
    );
    rules.defineRule('features.Weapon Proficiency (Heavy Flail)',
      'featureNotes.chainFighter', '=', '1'
    );
    rules.defineRule('selectableFeatureCount.Half-Orc (Racial Trait)',
      'half-OrcFeatures.Plagueborn', '+', '-1'
    );
    rules.defineRule('weapons.Bite', 'combatNotes.toothy', '=', '1');
  } else if(name.match(/Dwarf/)) {
    rules.defineRule('saveNotes.hardy.1', 'saveNotes.steelSoul', '+', '2');
    alternateRacialTraits = [
      ['Dwarf Hatred', 'Ancient Enmity'],
      ['Greed', 'Craftsman', 'Lorekeeper (Dwarf)'],
      ['Defensive Training', 'Deep Warrior'],
      ['Hardy', 'Magic Resistant', 'Stubborn'],
      ['Stability', 'Relentless'],
      ['Stonecunning', 'Stonesinger']
    ];
  } else if(name.match(/Elf/)) {
    alternateRacialTraits = [
      ['Weapon Familiarity (Elven Curve Blade)', 'Spirit Of The Waters'],
      ['Elven Immunities', 'Dreamspeaker', 'Lightbringer'],
      ['Elven Magic', 'Desert Runner', 'Eternal Grudge', 'Lightbringer',
       'Silent Hunter', 'Spirit Of The Waters', 'Woodcraft']
    ];
    rules.defineRule('features.Weapon Proficiency (Longspear)',
      'featureNotes.spiritOfTheWaters', '=', '1'
    );
    rules.defineRule('features.Weapon Proficiency (Net)',
      'featureNotes.spiritOfTheWaters', '=', '1'
    );
    rules.defineRule('features.Weapon Proficiency (Trident)',
      'featureNotes.spiritOfTheWaters', '=', '1'
    );
    rules.defineRule('selectableFeatureCount.Elf (Racial Trait)',
      'elfFeatures.Lightbringer', '+', '-1',
      'elfFeatures.Spirit Of The Waters', '+', '-1'
    );
    rules.defineRule
      ('casterLevels.Dreamspeaker', 'charisma', '?', 'source >= 15');
    rules.defineRule
      ('spells.Dream(Dreamspeaker5 Illu)', 'charisma', '?', 'source>=15');
    rules.defineRule
      ('elfFeatures.Lightbringer', 'intelligence', '?', 'source>=10');
  } else if(name.match(/Gnome/)) {
    alternateRacialTraits = [
      ['Defensive Training','Eternal Hope', 'Gift Of Tongues', 'Master Tinker',
       'Warden Of Nature'],
      ['Gnome Hatred', 'Eternal Hope', 'Gift Of Tongues', 'Master Tinker',
       'Warden Of Nature'],
      ['Gnome Magic', 'Magical Linguist', 'Pyromaniac'],
      ['Obsessive', 'Academician'],
      ['Resist Illusion', 'Magical Linguist', 'Pyromaniac']
    ];
    rules.defineRule('combatNotes.pyromaniac', '?', 'levels.Alchemist', null);
    rules.defineRule('languageCount', 'skillNotes.giftOfTongues.1', '+', null);
    rules.defineRule('skillNotes.giftOfTongues.1',
      'features.Gift Of Tongues', '?', null,
      '', '=', '0',
      'skills.Linguistics', '+', null
    );
    rules.defineRule('selectableFeatureCount.Gnome (Racial Trait)',
      'gnomeFeatures.Eternal Hope', '+', '-1',
      'gnomeFeatures.Gift Of Tongues', '+', '-1',
      'gnomeFeatures.Magical Linguist', '+', '-1',
      'gnomeFeatures.Master Tinker', '+', '-1',
      'gnomeFeatures.Pyromaniac', '+', '-1',
      'gnomeFeatures.Warden Of Nature', '+', '-1'
    );
    rules.defineRule
      ('casterLevels.MagicalLinguist', 'charisma', '?', 'source >= 11');
    rules.defineRule
      ('gnomeFeatures.Pyromaniac', 'charisma', '?', 'source >= 11');
  } else if(name.match(/Halfling/)) {
    alternateRacialTraits = [
      ['Fearless', 'Craven', 'Practicality', 'Wanderlust'],
      ['Halfling Luck', 'Craven', 'Underfoot (Halfling)', 'Wanderlust'],
      ['Keen Senses', 'Low Blow'],
      ['Sure-Footed', 'Outrider', 'Practicality', 'Swift As Shadows',
       'Warslinger']
    ];
    rules.defineRule('selectableFeatureCount.Halfling (Racial Trait)',
      'halflingFeatures.Craven', '+', '-1',
      'halflingFeatures.Practicality', '+', '-1',
      'halflingFeatures.Wanderlust', '+', '-1'
    ); 
    QuilvynRules.prerequisiteRules
      (rules, 'sanity', 'practicality', 'features.Practicality',
       "Sum 'skills.Craft' > 0 || Sum 'skills.Profession' > 0 || skills.Sense Motive > 0");
  } else if(name.match(/Human/)) {
    alternateRacialTraits = [
      ['Bonus Feat (Human)', 'Eye For Talent'],
      ['Skilled', 'Heart Of The Fields', 'Heart Of The Streets',
       'Heart Of The Wilderness']
    ];
    rules.defineRule('skillNotes.heartOfTheWilderness',
      'level', '=', 'Math.floor(source / 2)'
    );
  }
  if(alternateRacialTraits.length > 0) {
    rules.defineRule('selectableFeatureCount.' + name + ' (Racial Trait)',
      prefix + 'Level', '=', alternateRacialTraits.length
    );
    alternateRacialTraits.forEach(group => {
      let defaultAttr =
        prefix + 'DefaultsTo' + group[0].replaceAll(' ', '') + 'Feature';
      rules.defineRule(defaultAttr,
        prefix + 'Level', '=', '1',
        'suppressUseOfDefaults', '=', '0' // see randomizeOneCharacter
      );
      // Override level-based feature acquisition
      rules.defineRule
        (prefix + 'Features.' + group[0], prefix + 'Level', '=', 'null');
      rules.defineRule('selectableFeatures.' + name + ' - ' + group[0],
        defaultAttr, '=', 'source==1 ? 1 : null'
      );
      group.forEach(choice => {
        if(choice != group[0])
          rules.defineRule
            (defaultAttr, prefix + 'Features.' + choice, '=', '0');
        let note =
          'validationNotes.' + prefix + '-' + choice.replaceAll(' ' , '') + 'Alternatives';
        let prohibited = [];
        alternateRacialTraits.forEach(group => {
          if(group.includes(choice))
            prohibited = prohibited.concat(group.filter(x => x != choice));
        });
        // Filter duplicates
        prohibited =
          prohibited.filter((item, idx) => prohibited.indexOf(item) == idx);
        let text = choice + ' may not be combined with ' + 
            prohibited.join(prohibited.length == 2 ? ' or ' : ', ');
        text = text.replace(/,([^,]*)$/, ', or $1');
        rules.defineChoice('notes', note + ':' + text);
        rules.defineRule(note, prefix + 'Features.' + choice, '=', '0');
        prohibited.forEach(alt => {
          rules.defineRule(note, prefix + 'Features.' + alt, '+', '1');
        });
      });
    });
  }
};

/*
 * Defines in #rules# the rules associated with school #name# that cannot be
 * derived directly from the parameters passed to schoolRules.
 */
PFAPG.schoolRulesExtra = function(rules, name) {
  var prefix =
    name.charAt(0).toLowerCase() + name.substring(1).replaceAll(' ','');
  var schoolLevel = prefix + 'Level';
  if(name == 'Air') {
    rules.defineRule('skillNotes.airSupremacy',
      schoolLevel, '=', '2 + Math.floor(source / 5)'
    );
    rules.defineRule
      ('skillNotes.airSupremacy-1', schoolLevel, '?', 'source>=20');
  } else if(name == 'Earth') {
    rules.defineRule
      ('abilityNotes.earthGlide', schoolLevel, '=', 'source + " rd"');
    rules.defineRule
      ('magicNotes.earthSupremacy', schoolLevel, '?', 'source>=20');
  } else if(name == 'Water') {
    rules.defineRule
      ('abilityNotes.waterSupremacy', schoolLevel, '?', 'source>=10');
    rules.defineRule('skillNotes.waterSupremacy',
      schoolLevel, '=', '2 + Math.floor(source / 5)'
    );
    rules.defineRule
      ('skillNotes.waterSupremacy-1', schoolLevel, '?', 'source>=20');
  }
};

/* Sets #attributes#'s #attribute# attribute to a random value. */
PFAPG.randomizeOneAttribute = function(attributes, attribute) {
  // Handle limited animal companion choices of Cavalier and Summoner classes
  if(attribute == 'companion' &&
      ('levels.Cavalier' in attributes ||
       'selectableFeatures.Oracle - Bonded Mount' in attributes)) {
    let howMany = 1;
    for(let attr in attributes) {
      if(attr.startsWith('animalCompanion.'))
        howMany = 0;
    }
    if(howMany > 0) {
      let choices =
        'features.Small' in attributes && attributes['levels.Cavalier'] >= 4 ?
          ['Pony', 'Wolf', 'Boar', 'Dog'] :
        'features.Small' in attributes ? ['Pony', 'Wolf'] : ['Camel', 'Horse'];
      attributes['animalCompanion.' + choices[QuilvynUtils.random(0, choices.length - 1)]] = 1;
      attributes.animalCompanionName = SRD35.randomName(null);
    }
  }
  if(attribute == 'companion' && 'levels.Summoner' in attributes) {
    let choices = [];
    let howMany = 1;
    for(let attr in PFAPG.ANIMAL_COMPANIONS) {
      if(!attr.match(/Eidolon/))
        continue;
      if('animalCompanion.' + attr in attributes)
        howMany--;
      else
        choices.push(attr);
    }
    if(howMany == 1 && choices.length > 0) {
      attributes['animalCompanion.' + choices[QuilvynUtils.random(0, choices.length - 1)]] = 1;
      attributes.animalCompanionName = SRD35.randomName(null);
    }
  }
  // Avoid inappropriate selection of Witch sponsor and Rage Prophet spells
  let removedSpells = null;
  if(attribute == 'spells' &&
     ('levels.Oracle' in attributes || 'levels.Witch' in attributes)) {
    let qualifiedSpells = [];
    let unqualifiedSpells = [];
    let limitedSpells = {
      'prestige.Rage Prophet': [
        'Arcane Eye(O4 Divi)', 'Dream(O5 Illu)', 'See Invisibility(O2 Divi)',
        'Shadow Walk(O6 Illu)', 'Spectral Hand(O2 Necr)',
        'Unseen Servant(O1 Conj)', 'Vision(O7 Divi)', 'Whispering Wind(O2 Tran)'
      ],
      'selectableFeatures.Oracle - Battle Mystery': [
        'Enlarge Person(O1 Tran)', 'Fog Cloud(O2 Conj)', 'Wall Of Fire(O4 Evoc)'
      ],
      'selectableFeatures.Oracle - Bones Mystery': [
        'False Life(O2 Necr)', 'Fear(O4 Necr)', 'Circle Of Death(O6 Necr)',
        'Control Undead(O7 Necr)', 'Horrid Wilting(O8 Necr)',
        'Wail Of The Banshee(O9 Necr)'
      ],
      'selectableFeatures.Oracle - Flame Mystery': [
        'Burning Hands(O1 Evoc)', 'Fireball(O3 Evoc)', 'Wall Of Fire(O4 Evoc)',
        'Fire Seeds(O6 Conj)', 'Incendiary Cloud(O8 Conj)',
        'Fiery Body(O9 Tran)'
      ],
      'selectableFeatures.Oracle - Friend To The Animals': [
        "Summon Nature's Ally I(O1 Conj)", "Summon Nature's Ally II(O2 Conj)",
        "Summon Nature's Ally III(O3 Conj)", "Summon Nature's Ally IV(O4 Conj)",
        "Summon Nature's Ally V(O5 Conj)", "Summon Nature's Ally VI(O6 Conj)",
        "Summon Nature's Ally VII(O7 Conj)",
        "Summon Nature's Ally VIII(O8 Conj)", "Summon Nature's Ally IX(O9 Conj)"
      ],
      'selectableFeatures.Oracle - Haunted': [
        'Mage Hand(O0 Tran)', 'Ghost Sound(O0 Illu)', 'Levitate(O2 Tran)',
        'Minor Image(O2 Illu)', 'Telekinesis(O5 Tran)',
        'Reverse Gravity(O7 Tran)'
      ],
      'selectableFeatures.Oracle - Heavens Mystery': [
        'Color Spray(O1 Illu)', 'Hypnotic Pattern(O2 Illu)',
        'Rainbow Pattern(O4 Illu)', 'Overland Flight(O5 Tran)',
        'Chain Lightning(O6 Evoc)', 'Prismatic Spray(O7 Evoc)',
        'Sunburst(O8 Evoc)', 'Meteor Swarm(O9 Evoc)'
      ],
      'selectableFeatures.Oracle - Lore Mystery': [
        'Identify(O1 Divi)', 'Legend Lore(O4 Divi)',
        'Contact Other Plane(O5 Divi)', 'Vision(O7 Divi)',
        'Moment Of Prescience(O8 Divi)', 'Time Stop(O9 Tran)'
      ],
      'selectableFeatures.Oracle - Nature Mystery': [
        'Charm Animal(O1 Ench)', 'Barkskin(O2 Tran)',
        'Speak With Plants(B4 Divi)', 'Grove Of Respite(O4 Conj)',
        'Awaken(O5 Tran)', 'Stone Tell(O6 Divi)', 'Creeping Doom(O7 Conj)',
        'Animal Shapes(O8 Tran)', 'World Wave(O9 Tran)'
      ],
      'selectableFeatures.Oracle - Stone Mystery': [
        'Stone Call(O2 Conj)', 'Stoneskin(O5 Abju)', 'Stone Tell(O6 Divi)',
        'Statue(O7 Tran)', 'Repel Metal Or Stone(O8 Abju)',
        'Clashing Rocks(O9 Conj)'
      ],
      'selectableFeatures.Oracle - Waves Mystery': [
        'Touch Of The Sea(O1 Tran)', 'Slipstream(O2 Conj)',
        'Wall Of Ice(O4 Evoc)', 'Geyser(O5 Conj)', 'Fluid Form(O6 Tran)',
        'Vortex(O7 Evoc)', 'Seamantle(O8 Conj)', 'Tsunami(O9 Conj)'
      ],
      'selectableFeatures.Oracle - Wind Mystery': [
        'Alter Winds(O1 Tran)', 'Gust Of Wind(O2 Evoc)',
        'Cloak Of Winds(O3 Abju)', 'River Of Wind(O4 Evoc)',
        'Control Winds(O5 Tran)', 'Sirocco(O6 Evoc)', 'Whirlwind(O8 Evoc)'
      ],
      'selectableFeatures.Witch - Agility Patron': [
        'Jump(Witch1 Tran)', "Cat's Grace(Witch2 Tran)",
        'Haste(Witch3 Tran)', 'Freedom Of Movement(Witch4 Abju)',
        'Polymorph(Witch5 Tran)', "Mass Cat's Grace(Witch6 Tran)",
        'Ethereal Jaunt(Witch7 Tran)', 'Animal Shapes(Witch8 Tran)',
        'Shapechange(Witch9 Tran)'
      ],
      'selectableFeatures.Witch - Animals Patron': [
        'Charm Animal(Witch1 Ench)', 'Speak With Animals(Witch2 Divi)',
        'Dominate Animal(Witch3 Ench)', "Summon Nature's Ally IV(Witch4 Conj)",
        'Animal Growth(Witch5 Tran)', 'Antilife Shell(Witch6 Abju)',
        'Beast Shape IV(Witch7 Tran)', 'Animal Shapes(Witch8 Tran)',
        "Summon Nature's Ally IX(Witch9 Conj)"
      ],
      'selectableFeatures.Witch - Deception Patron': [
        'Ventriloquism(Witch1 Illu)', 'Invisibility(Witch2 Illu)',
        'Blink(Witch3 Tran)', // Confusion is on the Witch4 spell list
        'Passwall(Witch5 Tran)', 'Programmed Image(Witch6 Illu)',
        'Mass Invisibility(Witch7 Illu)', 'Scintillating Pattern(Witch8 Illu)',
        'Time Stop(Witch9 Tran)'
      ],
      'selectableFeatures.Witch - Elements Patron': [
        'Shocking Grasp(Witch1 Evoc)', 'Flaming Sphere(Witch2 Evoc)',
        'Fireball(Witch3 Evoc)', 'Wall Of Ice(Witch4 Evoc)',
        'Flame Strike(Witch5 Evoc)', 'Freezing Sphere(Witch6 Evoc)',
        'Vortex(Witch7 Evoc)', 'Fire Storm(Witch8 Evoc)',
        'Meteor Swarm(Witch9 Evoc)'
      ],
      'selectableFeatures.Witch - Endurance Patron': [
        'Endure Elements(Witch1 Abju)', "Bear's Endurance(Witch2 Tran)",
        'Protection From Energy(Witch3 Abju)', 'Spell Immunity(Witch4 Abju)',
        'Spell Resistance(Witch5 Abju)', "Mass Bear's Endurance(Witch6 Tran)",
        'Greater Restoration(Witch7 Conj)', 'Iron Body(Witch8 Tran)',
        'Miracle(Witch9 Evoc)'
      ],
      'selectableFeatures.Witch - Plague Patron': [
        'Detect Undead(Witch1 Divi)', 'Command Undead(Witch2 Necr)',
        'Contagion(Witch3 Necr)', 'Animate Dead(Witch4 Necr)',
        'Giant Vermin(Witch5 Tran)', 'Create Undead(Witch6 Necr)',
        'Control Undead(Witch7 Necr)', 'Create Greater Undead(Witch8 Necr)',
        'Energy Drain(Witch9 Necr)'
      ],
      'selectableFeatures.Witch - Shadow Patron': [
        'Silent Image(Witch1 Illu)', 'Darkness(Witch2 Evoc)',
        'Deeper Darkness(Witch3 Evoc)', 'Shadow Conjuration(Witch4 Illu)',
        'Shadow Evocation(Witch5 Illu)', 'Shadow Walk(Witch6 Illu)',
        'Greater Shadow Conjuration(Witch7 Illu)',
        'Greater Shadow Evocation(Witch8 Illu)', 'Shades(Witch9 Illu)'
      ],
      'selectableFeatures.Witch - Strength Patron': [
        'Divine Favor(Witch1 Evoc)', "Bull's Strength(Witch2 Tran)",
        'Greater Magic Weapon(Witch3 Tran)', 'Divine Power(Witch4 Evoc)',
        'Righteous Might(Witch5 Tran)', "Mass Bull's Strength(Witch6 Tran)",
        'Giant Form I(Witch7 Tran)', 'Giant Form II(Witch8 Tran)',
        'Shapechange(Witch9 Tran)'
      ],
      'selectableFeatures.Witch - Transformation Patron': [
        'Jump(Witch1 Tran)', "Bear's Endurance(Witch2 Tran)",
        'Beast Shape I(Witch3 Tran)', 'Beast Shape II(Witch4 Tran)',
        'Beast Shape III(Witch5 Tran)', 'Form Of The Dragon I(Witch6 Tran)',
        'Form Of The Dragon II(Witch7 Tran)',
        'Form Of The Dragon III(Witch8 Tran)', 'Shapechange(Witch9 Tran)'
      ],
      'selectableFeatures.Witch - Trickery Patron': [
        'Animate Rope(Witch1 Tran)', 'Mirror Image(Witch2 Illu)',
        'Major Image(Witch3 Illu)', 'Hallucinatory Terrain(Witch4 Illu)',
        'Mirage Arcana(Witch5 Illu)', 'Mislead(Witch6 Illu)',
        'Reverse Gravity(Witch7 Tran)', 'Screen(Witch8 Illu)',
        'Time Stop(Witch9 Tran)'
      ],
      'selectableFeatures.Witch - Water Patron': [
        'Bless Water(Witch1 Tran)', 'Curse Water(Witch1 Necr)',
        'Slipstream(Witch2 Conj)', 'Water Breathing(Witch3 Tran)',
        'Control Water(Witch4 Tran)', 'Geyser(Witch5 Conj)',
        'Elemental Body III(Witch6 Tran)', 'Elemental Body IV(Witch7 Tran)',
        'Seamantle(Witch8 Conj)', 'Tsunami(Witch9 Conj)'
      ],
      'selectableFeatures.Witch - Wisdom Patron': [
        'Shield Of Faith(Witch1 Abju)', "Owl's Wisdom(Witch2 Tran)",
        'Magic Vestment(Witch3 Tran)',
        'Lesser Globe Of Invulnerability(Witch4 Abju)', 'Dream(Witch5 Illu)',
        'Globe Of Invulnerability(Witch6 Abju)', 'Spell Turning(Witch7 Abju)',
        'Protection From Spells(Witch8 Abju)', "Mage's Disjunction(Witch9 Abju)"
      ]
    };
    for(let l in limitedSpells) {
      if(l in attributes)
        qualifiedSpells = qualifiedSpells.concat(limitedSpells[l]);
      else
        unqualifiedSpells = unqualifiedSpells.concat(limitedSpells[l]);
    }
    removedSpells = {};
    unqualifiedSpells = [...new Set(unqualifiedSpells)]; // remove duplicates
    unqualifiedSpells.forEach(s => {
      if(qualifiedSpells.includes(s))
        ; // empty; handles spells appearing in multiple lists
      else if(s in this.choices.spells) {
        removedSpells[s] = this.choices.spells[s];
        delete this.choices.spells[s];
      } else
        console.log('Unknown spell "' + s + '"');
    });
  }
  // {class,race}RulesExtra defaults characters to the archetypes and racial
  // traits from the core rules, allowing characters created with only the core
  // plugin to display correctly when the PFAPG plugin is loaded. However, this
  // also causes the randomizer to avoid selecting archetypes and racial traits,
  // believing that values have already been selected. Here we temporarily tell
  // {class,race}RulesExtra *not* to do such defaulting so that randomization
  // of these attributes will work properly.
  attributes.suppressUseOfDefaults = 1;
  Pathfinder.randomizeOneAttribute.apply
    (Pathfinder.rules, [attributes, attribute]);
  delete attributes.suppressUseOfDefaults;
  if(removedSpells)
    Object.assign(this.choices.spells, removedSpells);
};

/* Returns HTML body content for user notes associated with this rule set. */
PFAPG.ruleNotes = function() {
  return '' +
    "<h2>Quilvyn Pathfinder Advanced Player's Guide Rule Set Notes</h2>\n" +
    '<p>\n' +
    "Quilvyn Pathfinder Advanced Player's Guide Rule Set Version " + PFAPG.VERSION + '\n' +
    '</p>\n' +
    '<h3>Usage notes</h3>\n' +
    '<ul>\n' +
    '  <li>\n' +
    '    You can define characters with class features from the core rules' +
    '    by selecting the Core archetypes&mdash;for example, selecting Core' +
    '    Bard gives you a character with the core rules\' bard features. The' +
    '    PFAPG plugin defaults to giving characters the core archetypes, as' +
    '    well as the core rules\' racial traits, if no alternatives are' +
    '    selected. This allows characters generated using only the' +
    '    Pathfinder base plugin to display properly when using the PFAPG' +
    '    plugin.\n' +
    '  </li><li>\n' +
    '    Quilvyn gives the Oracle class its own spell list ("O" spells),' +
    '    rather than using spells from the Cleric list. The Oracle spell' +
    '    list includes spells particular to individual mysteries and curses' +
    '    as well as those particular to the Rage Prophet prestige class;' +
    '    when randomly assigning spells, Quilvyn restricts these spells to' +
    '    characters with the appropriate feature or Rage Prophet levels.\n' +
    '  </li><li>\n' +
    '    Quilvyn includes Small Eidolon, costing zero evolution points, in' +
    '    the list of evolutions available to Summoners. You can select this' +
    '    choice to give a Summoner a Small, rather than Medium, eidolon.\n' +
    '  </li><li>\n' +
    '    Quilvyn includes in the Witch spell list spells that are made' +
    '    available by specific patrons. Quilvyn randomly assigns these' +
    '    spells only to characters with the appropriate patron.\n' +
    '  </li><li>\n' +
    "    Quilvyn assumes that a witch's hexes that have durations dependent" +
    "    on the witch's intelligence modifier last for at least 1 round.\n" +
    '  </li><li>\n' +
    '    As rage powers, the Barbarian Disruptive and Spellbreaker features' +
    '    are usable only while raging.\n' +
    '  </li>\n' +
    '</ul>\n' +
    '<h3>Limitations</h3>\n' +
    '<ul>\n' +
    '  <li>\n' +
    '    Quilvyn does not note that save DCs for spells cast via the' +
    '    Major and Minor Spell Expertise feats are charisma-based.\n' +
    '  </li><li>\n' +
    '    Quilvyn assumes that the Mental Acuity revelation of a Lore Oracle' +
    '    is taken at the minimum possible level (7).\n' +
    '  </li><li>\n' +
    '    Quilvyn does not note the Expanded Arcana requirement that the' +
    '    character has levels in a class with limited spells known.\n' +
    '  </li><li>\n' +
    '    Quilvyn does not note the age requirement (100 years or older) for' +
    '    the Breadth Of Experience feat.\n' +
    '  </li>\n' +
    '</ul>\n' +
    '<h3>Copyrights and Licensing</h3>\n' +
    '<p>\n' +
    'Pathfinder material is Open Game Content from the Pathfinder ' +
    'Roleplaying Game Reference Document, released by Paizo Publishing, LLC ' +
    'under the Open Game License. ©2011, Paizo Publishing, LLC; Author: ' +
    'Paizo Publishing, LLC.\n' +
    '</p><p>\n' +
    'Open Game License v 1.0a Copyright 2000, Wizards of the Coast, LLC. You ' +
    'should have received a copy of the Open Game License with this program; ' +
    'if not, you can obtain one from ' +
    'https://media.wizards.com/2016/downloads/SRD-OGL_V1.1.pdf. ' +
    '<a href="plugins/ogl-pathfinder.txt">Click here</a> to see the license.<br/>\n'+
    '</p>\n';
};
